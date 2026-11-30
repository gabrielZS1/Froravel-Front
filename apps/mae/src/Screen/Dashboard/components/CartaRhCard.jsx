// src/Screen/Dashboard/components/CartaRhCard.jsx
import { useState } from 'react';
import { Send, CheckCircle2, Clock, Eye, Building2, Lock } from 'lucide-react';
import { getApiBase } from '@floravel/shared';

const SUGESTOES = [
  {
    categoria: 'SAIR_MAIS_CEDO',
    assunto: 'Solicitação para sair mais cedo',
    modelo: 'Olá equipe de RH, gostaria de solicitar flexibilização para sair mais cedo em dias específicos da semana para acompanhar a rotina do meu bebê.',
  },
  {
    categoria: 'ENTRAR_MAIS_TARDE',
    assunto: 'Solicitação para entrar mais tarde',
    modelo: 'Olá equipe de RH, devido às madrugadas de cuidado e amamentação, gostaria de alinhar um horário de entrada mais flexível pela manhã.',
  },
  {
    categoria: 'PAUSA_DESCANSO',
    assunto: 'Pausa rápida para descanso',
    modelo: 'Olá equipe de RH, gostaria de solicitar um intervalo breve durante o expediente para descanso físico e recuperação emocional.',
  },
  {
    categoria: 'PAUSA_AMAMENTACAO',
    assunto: 'Pausa para amamentação / extração de leite',
    modelo: 'Olá equipe de RH, preciso de pausas regulares durante a jornada para amamentar/extrair leite e preparar a mamadeira, evitando desconforto e que o leite seque.',
  },
];

const STATUS_STYLE = {
  PENDENTE: { label: 'Enviada ao RH', cls: 'bg-[#FBF0F0] text-[#7A2E3A] border-[#E8C5CA]', icon: Clock },
  EM_ANALISE: { label: 'Em análise', cls: 'bg-[#FEF7EA] text-[#8A5A10] border-[#F0D9B5]', icon: Eye },
  ATENDIDA: { label: 'Respondida', cls: 'bg-[#EAF3EC] text-[#1F3A27] border-[#C5DEC9]', icon: CheckCircle2 },
};

export default function CartaRhCard({
  empresaNome = 'Florável Corporate',
  departamento = '',
  cartas = [],
  onCartaEnviada,
}) {
  const [categoria, setCategoria] = useState('PAUSA_AMAMENTACAO');
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [anonima, setAnonima] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const aplicarSugestao = (sug) => {
    setCategoria(sug.categoria);
    setAssunto(sug.assunto);
    setMensagem(sug.modelo);
    setErro('');
  };

  const handleEnviar = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    const assuntoLimpo = assunto.trim();
    const mensagemLimpa = mensagem.trim();
    if (!assuntoLimpo || !mensagemLimpa) {
      setErro('Preencha o assunto e escreva sua carta antes de enviar.');
      return;
    }

    const token = localStorage.getItem('floravel_jwt');
    setEnviando(true);
    try {
      if (token) {
        const res = await fetch(`${getApiBase()}/api/corporativo/cartas`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            categoria,
            assunto: assuntoLimpo,
            mensagem: mensagemLimpa,
            anonima,
          }),
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload?.message || 'Não foi possível enviar sua carta ao RH.');
        }
        const nova = await res.json();
        onCartaEnviada?.(nova);
      } else {
        onCartaEnviada?.({
          id: `local-${Date.now()}`,
          categoria,
          assunto: assuntoLimpo,
          mensagem: mensagemLimpa,
          anonima,
          status: 'PENDENTE',
          dataEnvio: new Date().toISOString(),
        });
      }

      setAssunto('');
      setMensagem('');
      setSucesso('Sua carta foi enviada ao RH da sua empresa.');
      setTimeout(() => setSucesso(''), 5000);
    } catch (err) {
      setErro(err.message || 'Erro ao enviar carta.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-6 font-dmsans text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#294D33]">
            <Building2 size={14} aria-hidden="true" />
            <span>{empresaNome}{departamento ? ` • ${departamento}` : ''}</span>
          </span>
          <h3 className="font-fraunces text-[20px] sm:text-[22px] text-[#1F3A27] mt-1">
            Escrever carta de apoio para o RH
          </h3>
          <p className="text-[13.5px] text-[#4A5E4D] mt-0.5 leading-relaxed">
            Comunique necessidades da sua jornada materna — como sair mais cedo, entrar mais tarde, pausas para descanso ou amamentação/mamadeira.
          </p>
        </div>
      </div>

      {/* Atalhos rápidos */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#516B55]">Sugestões rápidas (clique para preencher):</p>
        <div className="flex flex-wrap gap-2">
          {SUGESTOES.map((sug) => {
            const ativo = categoria === sug.categoria && assunto === sug.assunto;
            return (
              <button
                key={sug.categoria}
                type="button"
                onClick={() => aplicarSugestao(sug)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  ativo
                    ? 'bg-[#294D33] text-white border-[#294D33]'
                    : 'bg-white text-[#1F3A27] border-[#E4DAD5] hover:bg-[#F5EDE9]'
                }`}
              >
                {sug.assunto.replace('Solicitação para ', '').replace('Pausa rápida para ', 'Tempo para ')}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleEnviar} className="space-y-4">
        <div>
          <label htmlFor="carta-rh-assunto" className="block text-xs font-semibold text-[#1F3A27] mb-1">
            Assunto da carta
          </label>
          <input
            id="carta-rh-assunto"
            type="text"
            maxLength={160}
            value={assunto}
            onChange={(e) => setAssunto(e.target.value)}
            placeholder="Ex.: Pausa para amamentação / mamadeira ou ajuste de horário"
            className="w-full rounded-control border border-[#DDD0CA] bg-white px-3.5 py-2.5 text-sm text-[#2B2829] focus:outline-none focus:ring-2 focus:ring-[#294D33]/40"
          />
        </div>

        <div>
          <label htmlFor="carta-rh-mensagem" className="block text-xs font-semibold text-[#1F3A27] mb-1">
            Sua mensagem para o RH
          </label>
          <textarea
            id="carta-rh-mensagem"
            rows={4}
            maxLength={4000}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="Conte o que ajudaria você neste momento (ex.: sair mais cedo, entrar mais tarde, pausas para descanso ou para extrair leite/dar mamadeira)."
            className="w-full rounded-control border border-[#DDD0CA] bg-white px-3.5 py-2.5 text-sm text-[#2B2829] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#294D33]/40"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-[#4A5E4D] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={anonima}
              onChange={(e) => setAnonima(e.target.checked)}
              className="rounded border-[#C8B9B2] text-[#294D33] focus:ring-[#294D33]"
            />
            <Lock size={13} aria-hidden="true" />
            <span>Enviar sem exibir meu nome ao RH (anônima)</span>
          </label>

          <button
            type="submit"
            disabled={enviando}
            className="fl-btn fl-btn--primary inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <Send size={15} aria-hidden="true" />
            <span>{enviando ? 'Enviando...' : 'Enviar carta ao RH'}</span>
          </button>
        </div>

        {erro && (
          <p role="alert" className="text-xs font-medium text-[#7A2E3A] bg-[#FBF0F0] border border-[#E8C5CA] rounded-control px-3 py-2">
            {erro}
          </p>
        )}
        {sucesso && (
          <p role="status" className="text-xs font-medium text-[#1F3A27] bg-[#EAF3EC] border border-[#C5DEC9] rounded-control px-3 py-2">
            {sucesso}
          </p>
        )}
      </form>

      {cartas.length > 0 && (
        <div className="pt-4 border-t border-[#E4DAD5] space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#516B55]">
            Cartas enviadas ({cartas.length})
          </h4>
          <div className="space-y-2.5">
            {cartas.map((carta) => {
              const st = STATUS_STYLE[carta.status] || STATUS_STYLE.PENDENTE;
              const StatusIcon = st.icon;
              return (
                <div
                  key={carta.id}
                  className="rounded-xl border border-[#E4DAD5] bg-white p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1F3A27]">{carta.assunto}</p>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${st.cls}`}>
                      <StatusIcon size={12} aria-hidden="true" />
                      {st.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5E4D] leading-relaxed">{carta.mensagem}</p>
                  {carta.respostaRh && (
                    <div className="mt-2 rounded-lg bg-[#F5F9F6] border border-[#D4E4D7] px-3 py-2 text-xs text-[#1F3A27]">
                      <strong>Retorno do RH:</strong> {carta.respostaRh}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
