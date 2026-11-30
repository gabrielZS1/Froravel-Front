// src/App.jsx
import { Component, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bell, LogOut, ChevronLeft, Menu, X } from 'lucide-react';
import InstallAppButton from './Components/Pwa/InstallAppButton';
import { getApiBase, fetchCurrentUserProfile } from '@floravel/shared';

// IMPORTANDO AS TELAS
import DashboardScreen from './Screen/Dashboard/DashboardScreen';
import CheckInScreen from './Screen/Dashboard/CheckInScreen';
import AgendamentoScreen from './Screen/Services/AgendamentoScreen';
import RedeApoioScreen from './Screen/Services/ApoioScreen';
import ComunidadeScreen from './Screen/Community/ComunidadeScreen';
import FeedScreen from './Screen/Community/FeedScreen';
import PerfilScreen from './Screen/Profile/PerfilScreen';
import BibliotecaScreen from './Screen/Community/BibliotecaScreen';
import FeedbacksScreen from './Screen/Feedback/FeedbacksScreen';
import AcessibilidadeScreen from './Screen/Accessibility/AcessibilidadeScreen';
import DenunciasScreen from './Screen/Safety/DenunciasScreen';
import LojinhaFloresScreen from './Screen/Gamification/LojinhaFloresScreen';

// CONTEXTO E BARRA DE ACESSIBILIDADE
import {
  AccessibilityProvider,
  useAccessibility,
} from './Components/Accessibility/AccessibilityContext';
import AccessibilityQuickBar from './Components/Accessibility/AccessibilityQuickBar';
import LiveCaptionBar from './Components/Accessibility/LiveCaptionBar';
import FlowerCounterBadge from './Components/Gamification/FlowerCounterBadge';
import InviteModal from './Screen/Dashboard/components/InviteModal';
import OnboardingQuizModal from './Components/Onboarding/OnboardingQuizModal';
import DenunciaModal from './Components/Safety/DenunciaModal';

// ITEM DE NAVEGAÇÃO: tipográfico, com a folha Florável marcando onde a mãe está
// (estilo em packages/shared/src/styles/floravel-ui.css → .fl-nav-item)
const NavItem = ({ label, active, onClick, badge }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    className="fl-nav-item font-dmsans select-none"
  >
    <span className="truncate">{label}</span>

    {badge && (
      <span className="fl-tag shrink-0 bg-[#294D33] text-[#FBF7F2]">
        {badge}
      </span>
    )}
  </button>
);

// MODAL DE LOGOUT COM PORTAL CENTRALIZADO
const LogoutModal = ({ isOpen, onConfirm, onCancel }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn"
      onClick={onCancel}
    >
      <div 
        className="bg-[#FFFDFC] rounded-[18px] p-8 max-w-sm w-full shadow-[0_2px_6px_rgba(43,40,41,.06),0_28px_56px_-24px_rgba(31,58,39,.4)] text-center font-dmsans border border-[#EADFDA] text-[#2B2829] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-[26px] font-fraunces font-normal tracking-[-0.015em] text-[#1F3A27] mb-2">Sair da conta?</h3>
        <p className="text-[14.5px] text-[#5A5254] mb-7 leading-relaxed">Tem certeza de que deseja sair do seu espaço seguro?</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="fl-btn fl-btn--secondary flex-1"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="fl-btn fl-btn--danger flex-1"
          >
            Sim, sair
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

const POSSIBLE_NOTIFICATIONS = [
  { id: 1, title: "Lembrete de Autocuidado", desc: "Já bebeu água hoje? O seu corpo precisa de hidratação.", time: "Há 10 min", color: "text-[#E8A9BB]", bg: "bg-[#F4DDE5]" },
  { id: 2, title: "Novo artigo disponível", desc: "Publicamos: 'Como lidar com o choro no fim da tarde'.", time: "Há 1 hora", color: "text-[#294D33]", bg: "bg-[#FCF7F9]" },
  { id: 3, title: "Roda de Conversa", desc: "O grupo 'Mães de primeira viagem' tem 2 vagas abertas.", time: "Há 3 horas", color: "text-[#516B55]", bg: "bg-[#EBF3ED]" },
  { id: 4, title: "Mensagem da Rede", desc: "Pedir ajuda é um ato de coragem.", time: "Ontem", color: "text-amber-600", bg: "bg-amber-50" }
];

function AppContent() {
  // 1. ESTADOS DE NAVEGAÇÃO
  const [activeTab, setActiveTab] = useState('home');
  const [history, setHistory] = useState(['home']);

  // 2. ESTADOS DOS MODAIS/MENUS
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [currentNotifs, setCurrentNotifs] = useState([]);
  const [hasUnread, setHasUnread] = useState(true);
  const notifRef = useRef(null);

  // 3. ESTADOS GLOBAIS DE CONSULTAS, SESSÃO E GAMIFICAÇÃO
  const [sessaoMae, setSessaoMae] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('floravel_mae_sessao') || '{}') || {};
    } catch {
      return {};
    }
  });
  const nomeUsuarioAtual = sessaoMae?.nome?.trim() || 'Mariana Silva';
  const primeiroNomeAtual = nomeUsuarioAtual.split(' ')[0] || 'Mariana';
  const fotoUsuarioAtual = sessaoMae?.fotoUrl || '/img/ilustracoes/florescer.jpg';
  const codigoPublicoAtual =
    sessaoMae?.codigoPublico || localStorage.getItem('floravel_codigo_publico') || '#FLR-M8R4K2';
  const iniciaisUsuarioAtual = nomeUsuarioAtual
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'MS';

  useEffect(() => {
    const syncSessao = () => {
      try {
        setSessaoMae(JSON.parse(localStorage.getItem('floravel_mae_sessao') || '{}') || {});
      } catch {
        // ignore
      }
    };
    window.addEventListener('floravel_sessao_atualizada', syncSessao);
    window.addEventListener('storage', syncSessao);

    const token = localStorage.getItem('floravel_jwt');
    const apiBase = getApiBase();
    if (token && apiBase) {
      fetchCurrentUserProfile({ apiBase, token })
        .then((me) => {
          if (!me) return;
          setSessaoMae((prev) => {
            const atualizado = { ...prev, ...me };
            try {
              localStorage.setItem('floravel_mae_sessao', JSON.stringify(atualizado));
            } catch (_) {}
            return atualizado;
          });
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('floravel_sessao_atualizada', syncSessao);
      window.removeEventListener('storage', syncSessao);
    };
  }, []);

  const [agendamentosGlobais, setAgendamentosGlobais] = useState([]);
  const [profEmFoco, setProfEmFoco] = useState(null);
  const [flowersCount, setFlowersCount] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('floravel_flores_saldo'));
      return Number.isFinite(saved) && saved >= 0 ? saved : 12;
    } catch {
      return 12;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('floravel_flores_saldo', String(flowersCount));
    } catch {}
  }, [flowersCount]);

  useEffect(() => {
    let active = true;
    try {
      const token = localStorage.getItem('floravel_jwt');
      const sessao = JSON.parse(localStorage.getItem('floravel_mae_sessao') || '{}');
      const maeId = sessao?.perfilId || sessao?.usuarioId;
      if (!token || !maeId) return;

      fetch(`${getApiBase()}/api/maes/${encodeURIComponent(maeId)}/flores`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          if (typeof data.saldoFlores === 'number') {
            setFlowersCount(data.saldoFlores);
          }
          if (Array.isArray(data.resgates)) {
            const normalizados = data.resgates.map((r) => ({
              id: r.id,
              titulo: r.titulo,
              custo: r.custo,
              codigo: r.codigoVoucher || r.codigo,
              data: r.dataResgate
                ? new Date(r.dataResgate).toLocaleDateString('pt-BR')
                : new Date().toLocaleDateString('pt-BR'),
            }));
            localStorage.setItem('floravel_resgates_flores', JSON.stringify(normalizados));
          }
        })
        .catch(() => {});
    } catch {}
    return () => {
      active = false;
    };
  }, []);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isGlobalDenunciaOpen, setIsGlobalDenunciaOpen] = useState(false);
  const [denunciaTarget, setDenunciaTarget] = useState({ targetUser: '', targetCodigoPublico: '', context: 'Plataforma Geral' });

  // 4. ESTADO DO QUESTIONÁRIO DE PRIMEIRO ACESSO (ANTES DO DASHBOARD)
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('onboarding') === 'true') {
        return null;
      }
      return JSON.parse(localStorage.getItem('floravel_onboarding_profile')) || null;
    } catch {
      return null;
    }
  });
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(() => !userProfile);

  // 5. CONTEXTO DE ACESSIBILIDADE
  const {
    getFilterStyle,
    getFontSizeClass,
    reducedMotion,
    expandedSpacing,
  } = useAccessibility();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setIsNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenNotifications = () => {
    if (!isNotifOpen) {
      const quantity = Math.floor(Math.random() * 3) + 1;
      const shuffled = [...POSSIBLE_NOTIFICATIONS].sort(() => 0.5 - Math.random());
      setCurrentNotifs(shuffled.slice(0, quantity));
      setHasUnread(false);
    }
    setIsNotifOpen(!isNotifOpen);
  };

  const handleTabChange = (newTab) => {
    setIsMenuOpen(false);
    if (newTab !== activeTab) {
      setHistory(prev => [...prev, newTab]);
      setActiveTab(newTab);
    }
  };

  const handleGoBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop();
      setHistory(newHistory);
      setActiveTab(newHistory[newHistory.length - 1]);
    }
  };

  const getScreenTitle = () => {
    switch (activeTab) {
      case 'home':
        return 'Painel Principal';
      case 'quiz':
        return 'Diário & Triagem';
      case 'network':
        return 'Rede de Apoio';
      case 'groups':
        return 'Rodas de Conversa';
      case 'feed':
        return 'Comunidade';
      case 'booking':
        return 'Meus Agendamentos';
      case 'library':
        return 'Biblioteca & Conteúdos';
      case 'help':
        return 'Central de Ajuda';
      case 'perfil':
        return 'Meu Perfil';
      case 'feedbacks':
        return 'Feedbacks & Avaliações';
      case 'accessibility':
        return 'Acessibilidade & Inclusão';
      case 'flores':
        return 'Clube & Lojinha de Flores';
      default:
        return 'FLORÁVEL';
    }
  };

  // SE FOR O PRIMEIRO ACESSO (OU REFAZENDO QUESTIONÁRIO), EXIBE A TELA DE PERGUNTAS ANTES DO DASHBOARD
  if (!userProfile || isOnboardingOpen) {
    return (
      <OnboardingQuizModal
        isOpen={true}
        onClose={() => setIsOnboardingOpen(false)}
        onProfileSaved={(newProfile) => {
          setUserProfile(newProfile);
          setIsOnboardingOpen(false);
        }}
      />
    );
  }

  const sidebarContent = (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 pb-6 scrollbar-thin">
        {/* LOGOTIPO */}
        <div className="flex items-center justify-between px-4 mb-4">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => handleTabChange('home')}
          >
            <img 
              src="/img/fotoheader/logo.png" 
              alt="Logo Florável" 
              className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-[24px] font-fraunces text-black font-bold tracking-wider uppercase transition-opacity duration-300 group-hover:opacity-85">
              FLORÁVEL
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen(false)}
            className="lg:hidden p-2 rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
            aria-label="Fechar menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Atalho de Navegação para o Portal Principal */}
        <a
          href={
            import.meta.env.VITE_LANDING_URL ||
            (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
              ? 'http://localhost:5173'
              : 'https://www.floravel.com.br')
          }
          className="group flex items-center justify-between min-h-[40px] px-3.5 mx-1 mb-5 rounded-control text-[13px] font-semibold text-[#516B55] hover:text-[#1F3A27] bg-[#FCF7F9] hover:bg-[#F7EEF1] border border-[#EADFDA] hover:border-[#E3CBD3]"
          title="Voltar para a Landing Page principal"
        >
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            Portal Principal
          </span>
          <span className="text-[11px] font-medium text-[#8C8386]">Início</span>
        </a>

        <nav className="space-y-0.5" aria-label="Navegação do portal da mãe">
          <NavItem label="Início" active={activeTab === 'home'} onClick={() => handleTabChange('home')} />
          <NavItem label="Diário & Triagem" active={activeTab === 'quiz'} onClick={() => handleTabChange('quiz')} />
          <NavItem label="Rede de Apoio" active={activeTab === 'network'} onClick={() => handleTabChange('network')} />
          <NavItem label="Rodas de Conversa" active={activeTab === 'groups'} onClick={() => handleTabChange('groups')} />
          <NavItem label="Comunidade" active={activeTab === 'feed'} onClick={() => handleTabChange('feed')} />
          <NavItem label="Meus Agendamentos" active={activeTab === 'booking'} onClick={() => handleTabChange('booking')} />
          <NavItem label="Biblioteca & Conteúdos" active={activeTab === 'library'} onClick={() => handleTabChange('library')} />
          <NavItem label="Lojinha de Flores" active={activeTab === 'flores'} onClick={() => handleTabChange('flores')} />
          <NavItem label="Denúncias" active={activeTab === 'safety'} onClick={() => handleTabChange('safety')} />
          <NavItem label="Acessibilidade" active={activeTab === 'accessibility'} onClick={() => handleTabChange('accessibility')} />
        </nav>

        {/* CARD DE ACOLHIMENTO RÁPIDO */}
        <div
          className="fl-lift mt-6 mx-1 overflow-hidden rounded-card bg-[#F4DDE5] border border-[#EBCBD5] cursor-pointer group"
          onClick={() => handleTabChange('network')}
        >
          <img
            src="/img/ilustracoes/hero-rede.jpg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="block w-full h-[60px] object-cover object-[50%_35%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="p-4 pt-3.5">
            <p className="font-fraunces text-[17px] leading-snug tracking-[-0.01em] text-[#1F3A27] mb-1">Você não está sozinha.</p>
            <p className="text-[12.5px] text-[#5B4A50] mb-3 leading-relaxed">
              Estamos aqui para acolher você a qualquer hora.
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleTabChange('network');
              }}
              className="fl-btn fl-btn--sm fl-btn--primary w-full justify-between"
            >
              <span>Preciso de ajuda</span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* RODAPÉ DO PERFIL (SEMPRE VISÍVEL E NUNCA CORTADO NO MOBILE) */}
      <div className="flex items-center justify-between px-2 pt-3 pb-1 border-t border-stone-100 shrink-0 bg-white mt-auto">
        <div 
          className="flex items-center gap-3 p-1.5 -ml-1 rounded-2xl hover:bg-[#F4DDE5]/40 transition-all duration-200 cursor-pointer group flex-1 mr-2 min-w-0" 
          onClick={() => handleTabChange('perfil')}
        >
          <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#E8A9BB]/40 shadow-2xs shrink-0 bg-[#F4DDE5]">
            <img
              src={fotoUsuarioAtual}
              alt={nomeUsuarioAtual}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[#2B2829] group-hover:text-[#294D33] transition leading-tight truncate">
              {nomeUsuarioAtual}
            </p>
            <p className="text-[11px] text-stone-500 font-medium truncate">Puerpério • Semana 7</p>
          </div>
        </div>
        <button 
          onClick={() => setIsLogoutModalOpen(true)} 
          className="p-2.5 text-[#8C8386] hover:text-red-700 hover:bg-red-50 rounded-control cursor-pointer shrink-0"
          title="Sair da conta"
          aria-label="Sair da conta"
        >
          <LogOut size={19} />
        </button>
      </div>
    </>
  );

  return (
    <div
      className={`flex h-dvh bg-[#FCF7F9] font-dmsans text-[#2B2829] relative overflow-hidden transition-all duration-300 ${getFilterStyle()} ${getFontSizeClass()} ${
        reducedMotion ? 'reduce-motion' : ''
      } ${expandedSpacing ? 'spacing-expanded' : ''}`}
    >
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onConfirm={() => {
          localStorage.removeItem('floravel_jwt');
          localStorage.removeItem('floravel_mae_sessao');
          const landingTarget =
            import.meta.env.VITE_LANDING_URL ||
            (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
              ? 'http://localhost:5173'
              : 'https://www.floravel.com.br');
          window.location.href = landingTarget;
        }}
        onCancel={() => setIsLogoutModalOpen(false)}
      />

      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex w-72 bg-white border-r border-stone-100 shadow-sm flex-col justify-between py-5 px-4 z-30 flex-shrink-0 overflow-x-hidden">
        {sidebarContent}
      </aside>

      {/* DRAWER MOBILE */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs animate-fadeIn"
            onClick={() => setIsMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-dvh max-h-dvh flex flex-col justify-between pt-4 pb-6 px-4 z-10 shadow-2xl overflow-hidden">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* ÁREA PRINCIPAL (MAIN CONTENT) */}
      <main className="flex-1 min-w-0 flex flex-col h-dvh overflow-hidden bg-[#FCF7F9]">

        {/* CABEÇALHO SUPERIOR */}
        <header className="h-16 sm:h-20 flex-shrink-0 flex items-center justify-between gap-2 px-3 sm:px-8 bg-white border-b border-stone-100 shadow-xs z-20">
          <div className="flex items-center gap-2 sm:gap-3 text-[15px] min-w-0">
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="lg:hidden p-2 border border-stone-200 rounded-xl text-[#294D33] hover:bg-[#FCF7F9] transition cursor-pointer active:scale-95"
              aria-label="Abrir menu de navegação"
            >
              <Menu size={20} />
            </button>

            <button 
              className="hidden sm:inline-flex p-2 border border-stone-200 rounded-xl hover:bg-[#FCF7F9] hover:border-stone-300 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-95" 
              onClick={handleGoBack} 
              disabled={history.length <= 1}
              title="Voltar"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="font-bold text-[#294D33] text-[15px] sm:text-lg truncate">
              {getScreenTitle()}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-4 flex-shrink-0">
            <InstallAppButton className="p-2.5 sm:px-4 bg-[#294D33] text-white hover:bg-[#1f3c27]" />

            <FlowerCounterBadge
              flowersCount={flowersCount}
              targetFlowers={15}
              onOpenInvite={() => setIsInviteModalOpen(true)}
              onOpenLojinha={() => handleTabChange('flores')}
            />

            <div className="hidden md:block">
              <AccessibilityQuickBar
                activeTab={activeTab}
                onOpenAccessibilityTab={() => handleTabChange('accessibility')}
              />
            </div>

            {/* NOTIFICAÇÕES */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={handleOpenNotifications} 
                className="relative p-2 sm:p-2.5 rounded-2xl text-stone-600 hover:bg-[#FCF7F9] hover:text-[#294D33] transition cursor-pointer active:scale-95"
                title="Notificações"
              >
                <Bell size={20} />
                {hasUnread && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#E8A9BB] rounded-full ring-2 ring-white"></span>
                )}
              </button>
              {isNotifOpen && (
                <div className="fixed left-3 right-3 sm:absolute sm:left-auto sm:right-0 top-18 sm:top-full mt-2 sm:w-80 max-w-sm sm:max-w-none mx-auto sm:mx-0 bg-white rounded-3xl shadow-2xl border border-stone-100 overflow-hidden animate-fadeIn z-50">
                  <div className="p-4 border-b border-stone-100 flex items-center justify-between">
                    <h4 className="font-bold text-[#2B2829] text-[15px]">Notificações</h4>
                    <span className="text-[12px] text-[#294D33] font-bold">Tudo lido</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {currentNotifs.map(n => (
                      <div key={n.id} className="p-4 border-b border-stone-50 hover:bg-[#FCF7F9] cursor-pointer transition">
                        <p className="text-[14px] font-bold text-[#2B2829]">{n.title}</p>
                        <p className="text-[13px] text-stone-600 mt-0.5">{n.desc}</p>
                        <span className="text-[11px] text-stone-400 mt-1 block">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AVATAR COM FOTO DA PERSONA */}
            <div 
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#E8A9BB]/50 shadow-2xs cursor-pointer hover:ring-2 hover:ring-[#294D33]/30 transition-all shrink-0 bg-[#F4DDE5]" 
              onClick={() => handleTabChange('perfil')}
              title={`Meu Perfil · ${nomeUsuarioAtual}`}
            >
              <img
                src={fotoUsuarioAtual}
                alt={`Meu Perfil · ${nomeUsuarioAtual}`}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </header>

        {/* ÁREA DINÂMICA DE CONTEÚDO */}
        <div className="flex-1 overflow-y-auto scroll-smooth p-4 sm:p-8 lg:px-12 xl:px-16 pb-28 lg:pb-20 bg-[#FCF7F9]">
          <div key={activeTab} className="fl-rise">
          {activeTab === 'home' && (
            <DashboardScreen
              setActiveTab={handleTabChange}
              userName={primeiroNomeAtual}
              agendamentos={agendamentosGlobais}
              flowersCount={flowersCount}
              setFlowersCount={setFlowersCount}
              onOpenInvite={() => setIsInviteModalOpen(true)}
              userProfile={userProfile}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
            />
          )}
          {activeTab === 'quiz' && <CheckInScreen setActiveTab={handleTabChange} />}
          {activeTab === 'groups' && <ComunidadeScreen />}
          {activeTab === 'feed' && (
            <FeedScreen
              currentUser={{ id: sessaoMae?.usuarioId || 'mae-atual', codigoPublico: codigoPublicoAtual, name: nomeUsuarioAtual, initials: iniciaisUsuarioAtual, role: 'mae', detail: 'Puerpério · semana 7' }}
              allowAnonymous
              showCrisisNote
              onReport={({ targetUser, context }) => {
                setDenunciaTarget({ targetUser: targetUser || '', context: context || 'Comunidade Florável' });
                setIsGlobalDenunciaOpen(true);
              }}
            />
          )}
          {activeTab === 'perfil' && (
            <PerfilScreen 
              onRedoOnboarding={() => setIsOnboardingOpen(true)} 
            />
          )}
          {activeTab === 'feedbacks' && <FeedbacksScreen />}
          {activeTab === 'library' && <BibliotecaScreen />}
          {activeTab === 'safety' && (
            <DenunciasScreen
              onOpenDenuncia={({ targetUser, targetCodigoPublico, context }) => {
                setDenunciaTarget({
                  targetUser: targetUser || '',
                  targetCodigoPublico: targetCodigoPublico || '',
                  context: context || 'Canal de Denúncias',
                });
                setIsGlobalDenunciaOpen(true);
              }}
            />
          )}
          {activeTab === 'accessibility' && <AcessibilidadeScreen />}
          {activeTab === 'flores' && (
            <LojinhaFloresScreen
              flowersCount={flowersCount}
              onSpendFlowers={(custo, novoSaldoServidor) =>
                setFlowersCount((prev) =>
                  typeof novoSaldoServidor === 'number'
                    ? novoSaldoServidor
                    : Math.max(0, prev - custo)
                )
              }
              onOpenInvite={() => setIsInviteModalOpen(true)}
              onGoToNetwork={() => handleTabChange('network')}
            />
          )}

          {activeTab === 'booking' && (
            <AgendamentoScreen
              setActiveTab={handleTabChange}
              agendamentos={agendamentosGlobais}
              cancelarAgendamento={(id) => setAgendamentosGlobais(prev => prev.filter(a => a.id !== id))}
            />
          )}
          {(activeTab === 'network' || activeTab === 'help') && (
            <RedeApoioScreen
              setActiveTab={handleTabChange}
              adicionarAgendamento={(novo) => setAgendamentosGlobais(prev => [...prev, novo])}
              profEmFoco={profEmFoco}
              setProfEmFoco={setProfEmFoco}
            />
          )}
          </div>
        </div>

        {/* BARRA DE NAVEGAÇÃO INFERIOR PARA MOBILE */}
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDFC]/95 backdrop-blur-md border-t border-[#E4DAD5] shadow-[0_-8px_24px_-16px_rgba(31,58,39,.25)] px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] flex items-center justify-around"
          aria-label="Navegação principal mobile"
        >
          {[
            { id: 'home', label: 'Início' },
            { id: 'network', label: 'Rede' },
            { id: 'quiz', label: 'Diário' },
            { id: 'groups', label: 'Rodas' },
            { id: 'booking', label: 'Agenda' },
          ].map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="fl-tab"
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <InviteModal
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          userName={primeiroNomeAtual}
          flowersCount={flowersCount}
          onInviteSuccess={(bonus) => setFlowersCount((prev) => prev + bonus)}
        />

        <LiveCaptionBar />

        <DenunciaModal
          isOpen={isGlobalDenunciaOpen}
          onClose={() => setIsGlobalDenunciaOpen(false)}
          targetUser={denunciaTarget.targetUser}
          targetCodigoPublico={denunciaTarget.targetCodigoPublico}
          context={denunciaTarget.context}
        />

      </main>
    </div>
  );
}

function hidratarSessaoDoHash() {
  if (typeof window === 'undefined') return;
  const hash = window.location.hash || '';
  if (!hash.startsWith('#auth=')) return;
  try {
    const b64 = decodeURIComponent(hash.slice('#auth='.length));
    const jsonStr = decodeURIComponent(escape(atob(b64)));
    const authData = JSON.parse(jsonStr);
    if (authData && typeof authData === 'object') {
      localStorage.setItem('floravel_mae_sessao', JSON.stringify(authData));
      if (authData.tokenSessao) localStorage.setItem('floravel_jwt', authData.tokenSessao);
      if (authData.codigoPublico) localStorage.setItem('floravel_codigo_publico', authData.codigoPublico);
    }
  } catch (_) {}
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || String(error || '') };
  }

  handleRecover = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (_) {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#FCF7F9] p-6 font-dmsans text-center">
          <div className="max-w-md bg-white rounded-3xl p-8 border border-stone-200 shadow-sm">
            <h2 className="text-2xl font-fraunces font-bold text-[#294D33] mb-2">
              Atualizando seu espaço Florável
            </h2>
            <p className="text-sm text-stone-600 mb-4">
              Detectamos uma falha inesperada na tela. Clique abaixo para recarregar com segurança.
            </p>
            {this.state.errorMsg && (
              <p className="text-[11px] font-mono text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5 mb-5 break-words">
                {this.state.errorMsg}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleRecover}
              className="fl-depth px-6 py-3 rounded-control bg-[#294D33] text-white font-bold text-sm hover:bg-[#1f3c27] transition cursor-pointer"
            >
              Limpar cache e recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  hidratarSessaoDoHash();
  return (
    <AppErrorBoundary>
      <AccessibilityProvider>
        <AppContent />
      </AccessibilityProvider>
    </AppErrorBoundary>
  );
}
