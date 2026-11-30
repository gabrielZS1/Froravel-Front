import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { APP_LINKS, getApiBase, navigateToApp } from '../../utils/appLinks';
import PasswordRecoveryFlow from './PasswordRecoveryFlow';
import EmailConfirmationFlow from './EmailConfirmationFlow';
import { ArrowLeft, X } from 'lucide-react';

const LOGIN_IMAGE = '/login-bg.png';
const LOGO = '/img/fotoheader/logo.png';
const API_BASE = getApiBase();
const GOOGLE_CLIENT_ID_PUBLIC = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const SESSAO_STORAGE_KEYS = {
  mae: 'floravel_mae_sessao',
  terapeuta: 'floravel_psi_sessao',
  rh: 'floravel_rh_sessao',
};

function resolverPapelDestino(tipoPerfil, papelFallback) {
  const norm = String(tipoPerfil || '').toUpperCase();
  if (norm === 'RH') return 'rh';
  if (norm === 'PSICOLOGO' || norm === 'TERAPEUTA') return 'terapeuta';
  if (norm === 'MAE') return 'mae';
  return papelFallback;
}

const PAPEIS = [
  { id: 'mae', label: 'Sou Mãe', desc: 'Acolhimento emocional, diário, triagem e rodas comunitárias.' },
  { id: 'terapeuta', label: 'Sou Terapeuta', desc: 'Consultório virtual, agenda e acolhimento de pacientes.' },
  { id: 'rh', label: 'Gestão RH', desc: 'Indicadores agregados ESG, licenças e bem-estar corporativo.' },
];

function formatarCpf(valor) {
  const digits = String(valor || '').replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function validarCpfModulo11Local(cpf) {
  const d = String(cpf || '').replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(d[i]) * (10 - i);
  const dig1 = ((soma * 10) % 11) % 10;
  if (dig1 !== Number(d[9])) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(d[i]) * (11 - i);
  const dig2 = ((soma * 10) % 11) % 10;
  return dig2 === Number(d[10]);
}

function calcularIdade(dataNascimentoStr) {
  if (!dataNascimentoStr) return null;
  const hoje = new Date();
  const nascimento = new Date(`${dataNascimentoStr}T00:00:00`);
  if (Number.isNaN(nascimento.getTime())) return null;
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const m = hoje.getMonth() - nascimento.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }
  return idade;
}

function extrairMensagemErro(errJson, fallback) {
  if (!errJson || typeof errJson !== 'object') return fallback;
  if (errJson.validationErrors && typeof errJson.validationErrors === 'object') {
    const primeira = Object.values(errJson.validationErrors).find(
      (msg) => typeof msg === 'string' && msg.trim().length > 0
    );
    if (primeira) return primeira;
  }
  if (errJson.message) return errJson.message;
  if (errJson.mensagem) return errJson.mensagem;
  return fallback;
}

export default function LoginScreen({ initialMode = 'login' }) {
  const [searchParams] = useSearchParams();
  const [modo, setModo] = useState(initialMode); // 'login' | 'cadastro'
  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  if (initialMode !== prevInitialMode) {
    setPrevInitialMode(initialMode);
    setModo(initialMode);
  }

  const [papel, setPapel] = useState(() => {
    const perfil = searchParams.get('perfil');
    return PAPEIS.some((p) => p.id === perfil) ? perfil : 'mae';
  });

  // Estados Login
  const [email, setEmail] = useState(() => searchParams.get('email') || '');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroLogin, setErroLogin] = useState('');
  const [carregandoLogin, setCarregandoLogin] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);

  // Estados Cadastro
  const [formCadastro, setFormCadastro] = useState({
    nome: '',
    email: '',
    cpf: '',
    senha: '',
    dataNascimento: '',
    termoAceito: true,
    responsavelNome: '',
    responsavelCpf: '',
    responsavelParentesco: 'Mãe',
    responsavelTelefone: '',
    responsavelEmail: '',
    consentimentoResponsavel: true,
  });
  const [carregandoCadastro, setCarregandoCadastro] = useState(false);
  const [erroCadastro, setErroCadastro] = useState('');
  const [govResult, setGovResult] = useState(null);
  const [validandoGov, setValidandoGov] = useState(false);
  const [mostrarAjudaVulnerabilidade, setMostrarAjudaVulnerabilidade] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(GOOGLE_CLIENT_ID_PUBLIC);
  const [googleReady, setGoogleReady] = useState(false);
  const googleBtnRef = useRef(null);
  const loginInFlightRef = useRef(false);
  const cadastroInFlightRef = useRef(false);

  const isCadastro = modo === 'cadastro';

  const idade = useMemo(() => calcularIdade(formCadastro.dataNascimento), [formCadastro.dataNascimento]);
  const isMenorIdade = papel === 'mae' && idade !== null && idade >= 13 && idade < 18;
  const isIdadeAbaixoMinimo = papel === 'mae' && idade !== null && idade < 13;
  const isIdadeAcimaMaximo = papel === 'mae' && idade !== null && idade > 80;
  const bloqueadoEspacoSeguro = papel === 'mae' && govResult?.bloqueadoEspacoSeguro === true;

  useEffect(() => {
    if (googleClientId || !API_BASE) return;
    fetch(`${API_BASE}/api/auth/oauth/google/config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (cfg?.enabled && cfg?.clientId) {
          setGoogleClientId(cfg.clientId);
        }
      })
      .catch(() => {});
  }, [googleClientId]);

  const salvarSessaoLocal = (authData, papelAtual) => {
    const chave = SESSAO_STORAGE_KEYS[papelAtual] || 'floravel_mae_sessao';
    localStorage.setItem(chave, JSON.stringify(authData));
    if (authData?.tokenSessao) {
      localStorage.setItem('floravel_jwt', authData.tokenSessao);
    }
    if (authData?.codigoPublico) {
      localStorage.setItem('floravel_codigo_publico', authData.codigoPublico);
    }
  };

  useEffect(() => {
    if (!googleClientId) return;
    const initGsi = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response?.credential) return;
          if (!API_BASE) {
            setErroLogin('Conta Google validada, mas o servidor backend ainda não está configurado neste ambiente.');
            return;
          }
          setCarregandoLogin(true);
          setErroLogin('');
          try {
            const res = await fetch(`${API_BASE}/api/auth/oauth/google`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                idToken: response.credential,
                tipoPerfil: papel === 'terapeuta' ? 'PSICOLOGO' : papel === 'rh' ? 'RH' : 'MAE',
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
              setErroLogin(data.message || 'Falha ao autenticar conta Google.');
              setCarregandoLogin(false);
              return;
            }
            const papelDestino = resolverPapelDestino(data?.tipoPerfil, papel);
            salvarSessaoLocal(data, papelDestino);
            navigateToApp(papelDestino, data);
          } catch {
            setErroLogin('Não foi possível validar o login Google no servidor.');
            setCarregandoLogin(false);
          }
        },
      });
      if (googleBtnRef.current) {
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          locale: 'pt-BR',
          width: googleBtnRef.current.offsetWidth || 380,
        });
      }
      setGoogleReady(true);
    };

    if (window.google?.accounts?.id) {
      initGsi();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.head.appendChild(script);
  }, [googleClientId, papel]);

  useEffect(() => {
    const handlePageShow = (e) => {
      if (e.persisted) {
        loginInFlightRef.current = false;
        cadastroInFlightRef.current = false;
        setCarregandoLogin(false);
        setCarregandoCadastro(false);
        setErroLogin('');
        setErroCadastro('');
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  useEffect(() => {
    if (!showForgotModal && !pendingConfirmation) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showForgotModal) setShowForgotModal(false);
        if (pendingConfirmation) setPendingConfirmation(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showForgotModal, pendingConfirmation]);

  const alternarModo = (novoModo) => {
    setModo(novoModo);
    setErroLogin('');
    setErroCadastro('');
    const targetPath = novoModo === 'cadastro' ? '/cadastro' : '/login';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  };

  /* ---------- Handlers Login ---------- */
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loginInFlightRef.current) return;

    setErroLogin('');

    const emailLimpo = email.trim().toLowerCase();
    if (!emailLimpo || !senha) {
      setErroLogin('Informe seu e-mail e sua senha para entrar.');
      return;
    }

    if (!API_BASE) {
      const demoAuthData = {
        usuarioId: `demo-${papel}`,
        perfilId: `demo-${papel}`,
        codigoPublico: papel === 'terapeuta' ? 'FLR-P14H90' : papel === 'rh' ? 'FLR-RH01' : 'FLR-M2C8R4',
        nome: emailLimpo.split('@')[0] || 'Mariana Silva',
        email: emailLimpo,
        tipoPerfil: papel === 'terapeuta' ? 'PSICOLOGO' : papel === 'rh' ? 'RH' : 'MAE',
      };
      salvarSessaoLocal(demoAuthData, papel);
      navigateToApp(papel, demoAuthData);
      return;
    }

    loginInFlightRef.current = true;
    setCarregandoLogin(true);
    try {
      const authRes = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailLimpo, senha }),
      });

      if (authRes.ok) {
        const authData = await authRes.json();
        const papelDestino = resolverPapelDestino(authData?.tipoPerfil, papel);
        if (papelDestino !== papel) {
          const rotuloConta =
            papelDestino === 'mae'
              ? 'Sou Mãe'
              : papelDestino === 'terapeuta'
              ? 'Sou Terapeuta'
              : 'Gestão RH';
          setErroLogin(
            `Esta conta está cadastrada como "${rotuloConta}". Selecione a aba "${rotuloConta}" acima para entrar (ou use o Acesso Rápido Demo Day).`
          );
          setCarregandoLogin(false);
          return;
        }
        salvarSessaoLocal(authData, papelDestino);
        navigateToApp(papelDestino, authData);
        return;
      }

      const errJson = await authRes.json().catch(() => ({}));
      setErroLogin(extrairMensagemErro(errJson, 'E-mail ou senha inválidos.'));
      setCarregandoLogin(false);
    } catch {
      setErroLogin('Não foi possível conectar ao servidor de autenticação.');
      setCarregandoLogin(false);
    } finally {
      loginInFlightRef.current = false;
    }
  };

  const handleGoogle = () => {
    setErroLogin('');
    if (!googleClientId) {
      setErroLogin('Login com Google não configurado neste ambiente.');
      return;
    }
    if (googleReady && window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          setErroLogin('Use o botão oficial do Google abaixo ou desative o bloqueador de pop-ups.');
        }
      });
      return;
    }
    setErroLogin('Serviço do Google ainda carregando. Tente novamente em instantes.');
  };

  /* ---------- Handlers Cadastro + API Governo ---------- */
  const simularFallbackGovernoLocal = (cpfLimpo, dataInformada) => {
    const hoje = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    if (cpfLimpo === '14582931065') {
      const anoReal = hoje.getFullYear() - 15;
      const dataReal = `${anoReal}-${pad(hoje.getMonth() + 1)}-${pad(hoje.getDate())}`;
      const divergente = Boolean(dataInformada && dataInformada !== dataReal);
      return {
        cpfValido: true,
        aprovadoParaCadastroMae: true,
        menorDeIdade: true,
        requerResponsavelLegal: true,
        bloqueadoEspacoSeguro: false,
        divergenciaCadastral: divergente,
        mensagemClinicaEtica: divergente
          ? 'Divergência identificada via Receita/Gov: data corrigida para 15 anos. Exige consentimento do responsável (ECA Art. 17 — sigilo garantido).'
          : 'Mãe adolescente (15 anos) identificada via CPF: exige responsável legal com garantia de sigilo ECA Art. 17.',
        dadosCidadao: { dataNascimentoOficial: dataReal, sexoRegistrado: 'F', idadeOficial: 15 },
      };
    }
    if (cpfLimpo === '52998224725') {
      return {
        cpfValido: true,
        aprovadoParaCadastroMae: false,
        bloqueadoEspacoSeguro: true,
        mensagemClinicaEtica:
          'As Rodas de Conversa e Comunidade Florável são um ambiente clínico exclusivo para mulheres no ciclo gravídico-puerperal.',
        dadosCidadao: { dataNascimentoOficial: '1992-03-15', sexoRegistrado: 'M', idadeOficial: 34 },
      };
    }
    if (!validarCpfModulo11Local(cpfLimpo)) {
      return {
        cpfValido: false,
        aprovadoParaCadastroMae: false,
        mensagemClinicaEtica: 'O CPF informado possui dígitos verificadores inválidos.',
      };
    }
    return {
      cpfValido: true,
      aprovadoParaCadastroMae: true,
      menorDeIdade: false,
      bloqueadoEspacoSeguro: false,
      mensagemClinicaEtica: 'Identidade civil e elegibilidade ao Espaço Seguro confirmadas.',
      dadosCidadao: { dataNascimentoOficial: dataInformada || '1996-05-20', sexoRegistrado: 'F' },
    };
  };

  const consultarApiGoverno = async (cpfBruto, dataAtual) => {
    const cpfLimpo = String(cpfBruto || '').replace(/\D/g, '');
    if (cpfLimpo.length !== 11) {
      setGovResult(null);
      return;
    }

    setValidandoGov(true);
    setErroCadastro('');
    let resultado = null;

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/governo/validar-identidade`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cpf: cpfLimpo,
            dataNascimentoInformada: dataAtual || null,
            nomeInformado: formCadastro.nome || null,
          }),
        });
        if (res.ok) resultado = await res.json();
      } catch {
        // Fallback local será aplicado abaixo
      }
    }

    if (!resultado) {
      resultado = simularFallbackGovernoLocal(cpfLimpo, dataAtual);
    }

    setGovResult(resultado);
    if (resultado?.dadosCidadao?.dataNascimentoOficial && resultado.cpfValido && !resultado.bloqueadoEspacoSeguro) {
      setFormCadastro((prev) => ({
        ...prev,
        dataNascimento: resultado.dadosCidadao.dataNascimentoOficial,
      }));
    }
    setValidandoGov(false);
  };

  const handleCadastroChange = (e) => {
    const { name, type, checked, value } = e.target;
    let finalValue = type === 'checkbox' ? checked : value;
    if (name === 'cpf') {
      finalValue = formatarCpf(value);
      const apenasDigitos = finalValue.replace(/\D/g, '');
      if (apenasDigitos.length === 11) {
        consultarApiGoverno(finalValue, formCadastro.dataNascimento);
      } else {
        setGovResult(null);
      }
    }
    setErroCadastro('');
    setFormCadastro((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleCadastroSubmit = async (e) => {
    e.preventDefault();
    if (cadastroInFlightRef.current) return;

    setErroCadastro('');

    if (bloqueadoEspacoSeguro) {
      setErroCadastro(govResult.mensagemClinicaEtica);
      return;
    }

    if (papel === 'mae' && formCadastro.dataNascimento) {
      if (isIdadeAbaixoMinimo) {
        setErroCadastro('Idade mínima de auto-cadastro: 13 anos. Utilize os canais de proteção infantil abaixo.');
        return;
      }
      if (isIdadeAcimaMaximo) {
        setErroCadastro('Data inválida: idade máxima permitida é de 80 anos.');
        return;
      }
      if (isMenorIdade) {
        if (
          !formCadastro.responsavelNome.trim() ||
          !formCadastro.responsavelCpf.trim() ||
          !formCadastro.responsavelTelefone.trim() ||
          !formCadastro.consentimentoResponsavel
        ) {
          setErroCadastro('Para mães de 13 a 17 anos, informe os dados e o consentimento do responsável legal (ECA/LGPD).');
          return;
        }
      }
    }

    if (!API_BASE) {
      const demoAuthData = {
        usuarioId: `demo-${papel}`,
        perfilId: `demo-${papel}`,
        codigoPublico: papel === 'terapeuta' ? 'FLR-P14H90' : papel === 'rh' ? 'FLR-RH01' : 'FLR-M2C8R4',
        nome: formCadastro.nome.trim() || 'Mariana Silva',
        email: formCadastro.email.trim().toLowerCase(),
        tipoPerfil: papel === 'terapeuta' ? 'PSICOLOGO' : papel === 'rh' ? 'RH' : 'MAE',
      };
      salvarSessaoLocal(demoAuthData, papel);
      navigateToApp(papel, demoAuthData);
      return;
    }

    if (papel !== 'mae') {
      setErroCadastro('Cadastro direto disponível para Mães. Para Terapeuta ou RH, use o Acesso Rápido Demo Day ou Google.');
      return;
    }

    cadastroInFlightRef.current = true;
    setCarregandoCadastro(true);

    const payload = {
      nome: formCadastro.nome.trim(),
      email: formCadastro.email.trim(),
      cpf: formCadastro.cpf ? formCadastro.cpf.replace(/\D/g, '') : null,
      senha: formCadastro.senha,
      dataNascimento: formCadastro.dataNascimento || null,
      responsavel: isMenorIdade
        ? {
            nome: formCadastro.responsavelNome.trim(),
            cpf: formCadastro.responsavelCpf.trim(),
            parentesco: formCadastro.responsavelParentesco,
            telefone: formCadastro.responsavelTelefone.trim(),
            email: formCadastro.responsavelEmail ? formCadastro.responsavelEmail.trim() : null,
            consentimentoAceito: formCadastro.consentimentoResponsavel,
          }
        : null,
    };

    try {
      const res = await fetch(`${API_BASE}/api/maes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const maeCriada = await res.json();
        setPendingConfirmation({
          email: maeCriada.email || formCadastro.email.trim().toLowerCase(),
          nome: maeCriada.nome || formCadastro.nome.trim(),
          senha: formCadastro.senha,
        });
        return;
      }

      const errJson = await res.json().catch(() => ({}));
      setErroCadastro(extrairMensagemErro(errJson, 'Não foi possível concluir o cadastro. Verifique os dados.'));
    } catch {
      setErroCadastro('Não foi possível conectar ao servidor para concluir o cadastro.');
    } finally {
      cadastroInFlightRef.current = false;
      setCarregandoCadastro(false);
    }
  };

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-control border border-[#DCD2CD] bg-[#FFFDFC] hover:border-[#CBBEB8] focus:bg-white focus:outline-none focus:border-[#294D33] focus:shadow-[0_0_0_4px_rgba(41,77,51,.12)] text-[15px] text-[#2B2829] shadow-[inset_0_1px_1px_rgba(43,40,41,.03)]';

  const papelLabel = PAPEIS.find((p) => p.id === papel)?.label || 'Entrar';

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden relative flex flex-col lg:block bg-[#faf8f4] antialiased">
      {/* ================================================================= */}
      {/* COLUNA DE FORMULÁRIO (Desliza da esquerda para direita no Cadastro) */}
      {/* ================================================================= */}
      <div
        className={`w-full lg:w-1/2 lg:h-dvh lg:absolute lg:top-0 lg:left-0 z-20 flex items-center justify-center px-5 py-3 sm:px-8 bg-[#faf8f4] ${
          isCadastro ? 'overflow-y-auto' : 'lg:overflow-hidden'
        }`}
      >
        <div className="w-full max-w-lg my-auto py-1">
          {/* Top row: Voltar para Home + Logo compacta */}
          <div className="flex items-center justify-between mb-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 min-h-[40px] text-[13px] sm:text-sm text-[#5A5254] hover:text-[#1F3A27] cursor-pointer"
            >
              <ArrowLeft size={15} />
              <span>Página inicial</span>
            </Link>
            <Link to="/" className="flex items-center gap-2 transition-transform hover:scale-105">
              <img src={LOGO} alt="Florável" className="h-8 w-auto object-contain" />
              <span className="font-serif text-lg sm:text-xl font-bold uppercase tracking-[0.06em] text-[#1f2a22]">
                FLORÁVEL
              </span>
            </Link>
          </div>

          {/* Título dinâmico + Abas deslizantes Login / Cadastro */}
          <div className="text-center mb-3">
            <h1 className="text-2xl sm:text-[1.6rem] font-bold text-[#1f2a22] font-serif leading-tight">
              {isCadastro ? 'Crie sua conta Florável' : 'Acesse seu espaço'}
            </h1>
            <p className="text-xs sm:text-[13px] text-gray-600 mt-0.5">
              {isCadastro
                ? 'Preencha seus dados abaixo — você já sai acolhida.'
                : 'Acolhimento, respeito e privacidade em cada etapa.'}
            </p>
          </div>

          {/* Alternador Rápido de Modo: Entrar vs Cadastrar */}
          <div className="fl-segmented mb-3">
            <button
              type="button"
              onClick={() => alternarModo('login')}
              data-active={!isCadastro}
              className="text-[14px] sm:text-[15px] cursor-pointer"
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => alternarModo('cadastro')}
              data-active={isCadastro}
              className="text-[14px] sm:text-[15px] cursor-pointer"
            >
              Criar Conta
            </button>
          </div>

          {/* Seletor de Perfil Compartilhado (Mãe / Terapeuta / RH) */}
          <div className="mb-3">
            <div className="fl-segmented bg-[#F3EDE9]">
              {PAPEIS.map((p) => {
                const ativo = papel === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPapel(p.id);
                      setErroLogin('');
                      setErroCadastro('');
                    }}
                    data-active={ativo}
                    aria-pressed={ativo}
                    className="min-h-[38px] px-2.5 text-[13px] cursor-pointer"
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ======================= MODO LOGIN / CADASTRO ======================= */}
          <div key={modo} className="animate-fadeIn transition-opacity duration-300 ease-out">
          {!isCadastro ? (
            <div>
              <form onSubmit={handleLoginSubmit} className="space-y-2.5">
                <div>
                  <label htmlFor="email" className="block text-[13px] font-semibold text-[#3A3537] mb-1.5">
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={papel === 'rh' ? 'gestor@empresa.com.br' : 'seuemail@exemplo.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="senha" className="block text-[13px] font-semibold text-[#3A3537]">
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs font-medium text-[#294D33] hover:underline cursor-pointer"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className={`${inputClass} pr-16`}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#56725a] hover:text-[#2f4a36] cursor-pointer"
                    >
                      {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                    </button>
                  </div>
                </div>

                {erroLogin && (
                  <p role="alert" className="fl-notice fl-notice--error fl-notice--compact">
                    {erroLogin}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={carregandoLogin}
                  className="fl-btn fl-btn--primary fl-btn--block mt-2"
                >
                  <span>{carregandoLogin ? 'Conectando...' : `Entrar como ${papelLabel}`}</span>
                </button>
              </form>

              {/* Atalhos de Demonstração (1 Clique) */}
              <div className="mt-3 pt-3 border-t border-[#d9d6cf]/60">
                <p className="text-[12px] font-medium text-[#6B6365] text-center mb-2">
                  Acesso Rápido Demo Day:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={APP_LINKS.mae}
                    className="min-h-[40px] text-center rounded-control bg-[#F7E6EC] border border-[#EED3DC] hover:bg-[#F2D9E2] hover:border-[#E3BAC7] inline-flex items-center justify-center"
                  >
                    <span className="text-[13px] font-semibold text-[#1F3A27]">Mãe</span>
                  </a>

                  <a
                    href={APP_LINKS.terapeuta}
                    className="min-h-[40px] text-center rounded-control bg-[#EBF3EE] border border-[#D3DFD4] hover:bg-[#E0ECE2] hover:border-[#BFD2C2] inline-flex items-center justify-center"
                  >
                    <span className="text-[13px] font-semibold text-[#1F3A27]">Terapeuta</span>
                  </a>

                  <a
                    href={APP_LINKS.rh}
                    className="min-h-[40px] text-center rounded-control bg-[#F5ECE3] border border-[#EADBCB] hover:bg-[#EFE2D5] hover:border-[#DFCAB3] inline-flex items-center justify-center"
                  >
                    <span className="text-[13px] font-semibold text-[#1F3A27]">RH B2B</span>
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 my-2.5">
                <div className="flex-1 h-px bg-[#d9d6cf]" />
                <span className="text-[12px] text-[#6B6365] font-medium">ou</span>
                <div className="flex-1 h-px bg-[#d9d6cf]" />
              </div>

              <div ref={googleBtnRef} className="w-full flex justify-center min-h-[40px]" />
              {!googleReady && (
                <button
                  type="button"
                  onClick={handleGoogle}
                  aria-label="Entrar com Google"
                  className="fl-btn fl-btn--secondary fl-btn--block text-[14px] text-[#3A3537]"
                >
                  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
                    <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
                    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
                  </svg>
                  <span>Continuar com Google</span>
                </button>
              )}

              <p className="text-xs sm:text-sm text-center text-stone-700 mt-2.5">
                Não possui uma conta?{' '}
                <button
                  type="button"
                  onClick={() => alternarModo('cadastro')}
                  className="font-bold text-[#294D33] underline decoration-[#E8A9BB] underline-offset-4 hover:text-[#1F3A27] cursor-pointer"
                >
                  Criar Conta agora
                </button>
              </p>
            </div>
          ) : (
            /* ======================= MODO CADASTRO DESLIZANTE ======================= */
            <div className="animate-fadeIn">
              <form onSubmit={handleCadastroSubmit} className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="cad-nome" className="block text-[12.5px] font-semibold text-[#3A3537] mb-1">
                      Nome completo
                    </label>
                    <input
                      id="cad-nome"
                      name="nome"
                      type="text"
                      required
                      placeholder="Seu nome completo"
                      value={formCadastro.nome}
                      onChange={handleCadastroChange}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="cad-email" className="block text-[12.5px] font-semibold text-[#3A3537] mb-1">
                      E-mail {papel === 'rh' ? 'corporativo' : ''}
                    </label>
                    <input
                      id="cad-email"
                      name="email"
                      type="email"
                      required
                      placeholder={papel === 'rh' ? 'gestor@empresa.com' : 'email@exemplo.com'}
                      value={formCadastro.email}
                      onChange={handleCadastroChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                {papel === 'mae' && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="cad-cpf" className="block text-[12.5px] font-semibold text-[#3A3537] mb-1">
                          CPF (Receita / Gov.br)
                        </label>
                        <input
                          id="cad-cpf"
                          name="cpf"
                          type="text"
                          placeholder="000.000.000-00"
                          value={formCadastro.cpf}
                          onChange={handleCadastroChange}
                          className={`${inputClass} tabular-nums`}
                        />
                      </div>

                      <div>
                        <label htmlFor="cad-nasc" className="block text-[12.5px] font-semibold text-[#3A3537] mb-1">
                          Nascimento (13 a 80a)
                        </label>
                        <input
                          id="cad-nasc"
                          name="dataNascimento"
                          type="date"
                          value={formCadastro.dataNascimento}
                          onChange={handleCadastroChange}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    {/* Atalhos Demo Day API Governo */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                      <span className="font-medium text-[#6B6365]">Testar Gov.br:</span>
                      <button
                        type="button"
                        onClick={() => {
                          const c = '390.533.447-05';
                          setFormCadastro((p) => ({ ...p, cpf: c, dataNascimento: '1996-05-20' }));
                          consultarApiGoverno(c, '1996-05-20');
                        }}
                        className="min-h-[28px] px-2.5 rounded-[6px] bg-[#F1ECE8] hover:bg-[#EBF3ED] text-[#3A3537] font-semibold cursor-pointer"
                      >
                        Adulta (F)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const c = '145.829.310-65';
                          setFormCadastro((p) => ({ ...p, cpf: c }));
                          consultarApiGoverno(c, formCadastro.dataNascimento || '1998-05-10');
                        }}
                        className="min-h-[28px] px-2.5 rounded-[6px] bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold cursor-pointer"
                      >
                        Menor 15a
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const c = '529.982.247-25';
                          setFormCadastro((p) => ({ ...p, cpf: c }));
                          consultarApiGoverno(c, formCadastro.dataNascimento || '1992-03-15');
                        }}
                        className="min-h-[28px] px-2.5 rounded-[6px] bg-[#FBEFF3] hover:bg-[#F6E1E8] text-[#7A2E3A] font-semibold cursor-pointer"
                      >
                        Masc. (Espaço Seguro)
                      </button>
                    </div>

                    {validandoGov && (
                      <p className="text-[12px] font-medium text-[#516B55]">
                        Validando identidade civil na Receita Federal...
                      </p>
                    )}

                    {govResult && (
                      <div
                        role="note"
                        className={`fl-notice fl-rise ${
                          govResult.bloqueadoEspacoSeguro
                            ? 'fl-notice--care'
                            : !govResult.cpfValido
                            ? 'fl-notice--error'
                            : govResult.divergenciaCadastral || govResult.menorDeIdade
                            ? 'fl-notice--attention'
                            : 'fl-notice--privacy'
                        }`}
                      >
                        <p className="fl-notice__title">
                          <span>
                            {govResult.bloqueadoEspacoSeguro
                              ? 'Espaço Seguro Exclusivo para Mães'
                              : !govResult.cpfValido
                              ? 'CPF Inválido'
                              : 'Receita Federal / Gov.br'}
                          </span>
                        </p>
                        <p>{govResult.mensagemClinicaEtica}</p>
                      </div>
                    )}
                  </div>
                )}

                {isIdadeAbaixoMinimo && (
                  <div role="note" className="fl-notice fl-notice--attention fl-rise">
                    <p className="fl-notice__title">
                      Proteção à Infância (&lt; 13 anos)
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <a href="tel:100" className="fl-btn fl-btn--sm bg-[#5C3F22] text-[#FFF8F0] hover:bg-[#4E351F] no-underline">
                        Disque 100
                      </a>
                      <a href="tel:190" className="fl-btn fl-btn--sm bg-[#FFFDFC] border-[#E8D5BD] text-[#5C3F22] hover:bg-white no-underline">
                        Conselho Tutelar / CRAS
                      </a>
                    </div>
                  </div>
                )}

                {isIdadeAcimaMaximo && (
                  <div role="note" className="fl-notice fl-notice--error fl-notice--compact">
                    Idade máxima permitida: 80 anos.
                  </div>
                )}

                {/* Responsável Legal (ECA Art. 17) */}
                {isMenorIdade && (
                  <div className="p-4 rounded-card bg-[#F1F5F0] border border-[#D3DFD4] space-y-2.5 text-[12.5px] fl-rise">
                    <div className="flex items-start gap-1.5 font-fraunces text-[15px] font-normal text-[#1F3A27]">
                      <span>Autorização do Responsável (ECA Art. 17 · {idade} anos)</span>
                    </div>
                    <div className="fl-notice fl-notice--privacy fl-notice--compact">
                      <span>Sigilo protegido: o responsável autoriza o uso, mas não acessa suas conversas.</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        name="responsavelNome"
                        type="text"
                        required={isMenorIdade}
                        placeholder="Nome do responsável *"
                        value={formCadastro.responsavelNome}
                        onChange={handleCadastroChange}
                        className="w-full min-h-[40px] px-3 rounded-[8px] border border-[#DCD2CD] bg-[#FFFDFC] text-[13px] focus:outline-none focus:border-[#294D33] focus:shadow-[0_0_0_4px_rgba(41,77,51,.12)]"
                      />
                      <input
                        name="responsavelCpf"
                        type="text"
                        required={isMenorIdade}
                        placeholder="CPF responsável *"
                        value={formCadastro.responsavelCpf}
                        onChange={handleCadastroChange}
                        className="w-full min-h-[40px] px-3 rounded-[8px] border border-[#DCD2CD] bg-[#FFFDFC] text-[13px] focus:outline-none focus:border-[#294D33] focus:shadow-[0_0_0_4px_rgba(41,77,51,.12)]"
                      />
                      <select
                        name="responsavelParentesco"
                        value={formCadastro.responsavelParentesco}
                        onChange={handleCadastroChange}
                        className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-[#DCD2CD] bg-[#FFFDFC] text-[13px] focus:outline-none focus:border-[#294D33] focus:shadow-[0_0_0_4px_rgba(41,77,51,.12)]"
                      >
                        <option value="Mãe">Mãe</option>
                        <option value="Pai">Pai</option>
                        <option value="Avó/Avô">Avó / Avô</option>
                        <option value="Tutor Legal">Tutor(a) Legal</option>
                      </select>
                      <input
                        name="responsavelTelefone"
                        type="tel"
                        required={isMenorIdade}
                        placeholder="WhatsApp (OTP) *"
                        value={formCadastro.responsavelTelefone}
                        onChange={handleCadastroChange}
                        className="w-full min-h-[40px] px-3 rounded-[8px] border border-[#DCD2CD] bg-[#FFFDFC] text-[13px] focus:outline-none focus:border-[#294D33] focus:shadow-[0_0_0_4px_rgba(41,77,51,.12)]"
                      />
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <button
                        type="button"
                        onClick={() => setMostrarAjudaVulnerabilidade((v) => !v)}
                        className="text-[12px] font-semibold text-[#294D33] underline decoration-[#294D33]/30 underline-offset-4 hover:decoration-[#294D33] cursor-pointer"
                      >
                        Sem apoio familiar? Ver canais
                      </button>
                      <label className="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                        <input
                          name="consentimentoResponsavel"
                          type="checkbox"
                          checked={formCadastro.consentimentoResponsavel}
                          onChange={handleCadastroChange}
                        />
                        Autorizado
                      </label>
                    </div>
                    {mostrarAjudaVulnerabilidade && (
                      <div className="fl-notice fl-notice--care fl-notice--compact">
                        Canais sigilosos: <strong>Disque 100</strong> • <strong>Ligue 180</strong> • <strong>CRAS / UBS</strong>.
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="cad-senha" className="block text-[12.5px] font-semibold text-[#3A3537] mb-1">
                    Senha segura
                  </label>
                  <input
                    id="cad-senha"
                    name="senha"
                    type="password"
                    required
                    placeholder="Mínimo de 6 caracteres"
                    value={formCadastro.senha}
                    onChange={handleCadastroChange}
                    className={inputClass}
                  />
                </div>

                {erroCadastro && (
                  <div role="alert" className="fl-notice fl-notice--error fl-notice--compact">
                    {erroCadastro}
                  </div>
                )}

                <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#5A5254] cursor-pointer">
                  <input
                    name="termoAceito"
                    type="checkbox"
                    checked={formCadastro.termoAceito}
                    onChange={handleCadastroChange}
                    className="mt-0.5 w-4 h-4 shrink-0 rounded border-[#CBBEB8]"
                  />
                  <span>
                    Concordo com os Termos de Privacidade (LGPD) e sigilo Florável. Emergências: CVV 188 / SAMU 192.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={carregandoCadastro || isIdadeAbaixoMinimo || isIdadeAcimaMaximo || bloqueadoEspacoSeguro}
                  className="fl-btn fl-btn--primary fl-btn--block"
                >
                  <span>{carregandoCadastro ? 'Preparando acesso...' : `Criar conta (${papelLabel})`}</span>
                </button>
              </form>

              <p className="text-[11px] text-center text-gray-600 mt-3">
                Já possui uma conta?{' '}
                <button
                  type="button"
                  onClick={() => alternarModo('login')}
                  className="font-bold text-[#2f4a36] hover:underline cursor-pointer"
                >
                  Fazer Login
                </button>
              </p>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* COLUNA DA IMAGEM COM FLORES (Fixa à direita)                      */}
      {/* ================================================================= */}
      <div className="hidden lg:block lg:w-1/2 lg:h-dvh lg:absolute lg:top-0 lg:right-0 z-10 overflow-hidden">
        <img src={LOGIN_IMAGE} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#faf8f4]/30 via-transparent to-black/15" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />

        <div className="absolute bottom-8 inset-x-8 p-6 rounded-[18px] bg-[#FFFDFC]/90 backdrop-blur-md border border-white/60 shadow-[0_2px_6px_rgba(43,40,41,.08),0_24px_48px_-20px_rgba(0,0,0,.35)] text-[#1f2a22] fl-rise">
          <p className="font-serif text-lg font-semibold leading-snug">
            {isCadastro
              ? '“Você não precisa dar conta de tudo sozinha. Floresça no seu tempo.”'
              : '“Um espaço seguro para acolher suas emoções no puerpério e na maternidade.”'}
          </p>
          <p className="text-xs text-[#4A5E4D] mt-1.5 font-medium">
            Florável · Saúde Emocional Materna &amp; Privacidade (LGPD / CFP)
          </p>
        </div>
      </div>

      {/* Modal de Recuperação de Senha */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#294D33]/40 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Recuperação de senha"
            className="relative w-full max-w-md bg-[#FCF7F9] rounded-[20px] p-6 sm:p-8 shadow-[0_2px_6px_rgba(43,40,41,.06),0_28px_56px_-24px_rgba(31,58,39,.4)] border border-[#EADFDA] text-left animate-scaleUp"
          >
            <button
              type="button"
              aria-label="Fechar recuperação de senha"
              onClick={() => setShowForgotModal(false)}
              className="absolute top-5 right-5 text-[#516B55] hover:text-[#294D33] hover:bg-[#F4DDE5] p-2 rounded-control transition cursor-pointer"
            >
              <X size={20} />
            </button>
            <PasswordRecoveryFlow
              isModal
              initialEmail={email}
              onClose={() => setShowForgotModal(false)}
              onSuccessLogin={(recoveredEmail) => {
                if (recoveredEmail) {
                  setEmail(recoveredEmail);
                }
                setShowForgotModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Modal de Confirmação de E-mail Pós-Cadastro */}
      {pendingConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#294D33]/40 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirmação de e-mail"
            className="relative w-full max-w-md bg-[#FCF7F9] rounded-[20px] p-6 sm:p-8 shadow-[0_2px_6px_rgba(43,40,41,.06),0_28px_56px_-24px_rgba(31,58,39,.4)] border border-[#EADFDA] text-left animate-scaleUp"
          >
            <button
              type="button"
              aria-label="Fechar confirmação de e-mail"
              onClick={() => setPendingConfirmation(null)}
              className="absolute top-5 right-5 text-[#516B55] hover:text-[#294D33] hover:bg-[#F4DDE5] p-2 rounded-control transition cursor-pointer"
            >
              <X size={20} />
            </button>
            <EmailConfirmationFlow
              isModal
              initialEmail={pendingConfirmation.email}
              nome={pendingConfirmation.nome}
              pendingAuthCredentials={{
                email: pendingConfirmation.email,
                senha: pendingConfirmation.senha,
              }}
              onClose={() => setPendingConfirmation(null)}
              onGoToLogin={(confirmedEmail) => {
                setPendingConfirmation(null);
                if (confirmedEmail) {
                  setEmail(confirmedEmail);
                }
                alternarModo('login');
              }}
              onEnterMaeApp={(sessionData) => {
                if (!sessionData?.tokenSessao) {
                  setPendingConfirmation(null);
                  if (sessionData?.email) setEmail(sessionData.email);
                  alternarModo('login');
                  return;
                }
                salvarSessaoLocal(sessionData, 'mae');
                navigateToApp('mae', sessionData);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
