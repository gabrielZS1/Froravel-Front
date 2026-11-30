import { useEffect, useState } from "react";
import { Mail, Clock, Eye, CheckCircle2, Send } from "lucide-react";
import { listarCartasRh, atualizarStatusCartaRh } from "../services/rhApi";

const DEMO_CARTAS = [
  {
    id: "demo-carta-1",
    remetenteNome: "Mariana Costa",
    departamento: "Engenharia & Produto",
    categoria: "PAUSA_AMAMENTACAO",
    assunto: "Pausa para amamentação / extração de leite",
    mensagem:
      "Olá equipe de RH, preciso de duas pausas de 25 minutos durante o expediente para extrair leite e preparar a mamadeira do meu bebê, evitando que o leite seque.",
    anonima: false,
    status: "PENDENTE",
    respostaRh: "",
    dataEnvio: "2026-11-30T11:20:00",
  },
  {
    id: "demo-carta-2",
    remetenteNome: "Colaboradora (Anônima)",
    departamento: "Operações & Atendimento",
    categoria: "SAIR_MAIS_CEDO",
    assunto: "Solicitação para sair mais cedo",
    mensagem:
      "Gostaria de alinhar a saída 1 hora mais cedo nas terças e quintas para acompanhar as consultas de puerpério e pediatria.",
    anonima: true,
    status: "EM_ANALISE",
    respostaRh: "Recebemos sua solicitação e estamos alinhando com a liderança da área.",
    dataEnvio: "2026-11-29T16:40:00",
  },
];

const STATUS_BADGE = {
  PENDENTE: { label: "Nova carta", cls: "bg-[#FBF0F0] text-[#7A2E3A] border-[#E8C5CA]", icon: Clock },
  EM_ANALISE: { label: "Em análise", cls: "bg-[#FEF7EA] text-[#8A5A10] border-[#F0D9B5]", icon: Eye },
  ATENDIDA: { label: "Atendida", cls: "bg-[#EAF3EC] text-[#1F3A27] border-[#C5DEC9]", icon: CheckCircle2 },
};

export default function CartasMaesScreen({
  empresaId,
  isDemoMode = false,
  onTriggerToast,
}) {
  const [cartas, setCartas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respostas, setRespostas] = useState({});
  const [salvandoId, setSalvandoId] = useState(null);

  useEffect(() => {
    let active = true;
    if (isDemoMode || !empresaId || String(empresaId).startsWith("demo-")) {
      setCartas(DEMO_CARTAS);
      setLoading(false);
      return;
    }

    setLoading(true);
    listarCartasRh(empresaId)
      .then((data) => {
        if (!active) return;
        setCartas(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!active) return;
        setCartas([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [empresaId, isDemoMode]);

  const handleAtualizar = async (carta, novoStatus) => {
    const respostaRh = (respostas[carta.id] ?? carta.respostaRh ?? "").trim();
    setSalvandoId(carta.id);

    try {
      if (!isDemoMode && empresaId && !String(empresaId).startsWith("demo-")) {
        const atualizada = await atualizarStatusCartaRh(carta.id, {
          status: novoStatus,
          respostaRh,
        });
        setCartas((prev) => prev.map((c) => (c.id === carta.id ? atualizada : c)));
      } else {
        setCartas((prev) =>
          prev.map((c) =>
            c.id === carta.id ? { ...c, status: novoStatus, respostaRh } : c
          )
        );
      }
      onTriggerToast?.("Carta atualizada e retorno salvo com sucesso.");
    } catch (err) {
      onTriggerToast?.(err?.message || "Não foi possível atualizar a carta.");
    } finally {
      setSalvandoId(null);
    }
  };

  return (
    <div className="space-y-6 font-dmsans">
      <div className="bg-white rounded-2xl border border-[#E4DAD5] p-6 sm:p-8 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#294D33]">
              <Mail size={14} aria-hidden="true" />
              <span>Escuta Corporativa</span>
            </span>
            <h2 className="font-fraunces text-2xl sm:text-3xl text-[#1F3A27] mt-1">
              Cartas das Mães para o RH
            </h2>
            <p className="text-sm text-[#4A5E4D] mt-1 max-w-2xl">
              Solicitações de acolhimento no trabalho enviadas pelas colaboradoras vinculadas ao Florável Corporate (horários flexíveis, descanso e pausas de amamentação).
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F5EDE9] text-[#1F3A27] border border-[#E4DAD5]">
            {cartas.length} {cartas.length === 1 ? "carta recebida" : "cartas recebidas"}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E4DAD5] p-8 text-center text-sm text-[#4A5E4D]">
          Carregando cartas recebidas...
        </div>
      ) : cartas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4DAD5] p-10 text-center space-y-2">
          <p className="font-fraunces text-xl text-[#1F3A27]">Nenhuma carta recebida ainda</p>
          <p className="text-sm text-[#4A5E4D]">
            Quando uma colaboradora com licença ativa enviar uma solicitação pelo Espaço da Mãe, ela aparecerá aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {cartas.map((carta) => {
            const st = STATUS_BADGE[carta.status] || STATUS_BADGE.PENDENTE;
            const StatusIcon = st.icon;
            const valorResposta = respostas[carta.id] ?? carta.respostaRh ?? "";

            return (
              <article
                key={carta.id}
                className="bg-white rounded-2xl border border-[#E4DAD5] p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#516B55]">
                      <span className="font-semibold text-[#1F3A27]">{carta.remetenteNome}</span>
                      {carta.departamento && <span>• {carta.departamento}</span>}
                    </div>
                    <h3 className="font-fraunces text-xl text-[#1F3A27]">{carta.assunto}</h3>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${st.cls}`}>
                    <StatusIcon size={13} aria-hidden="true" />
                    {st.label}
                  </span>
                </div>

                <p className="text-sm text-[#2B2829] leading-relaxed bg-[#FCF7F9] border border-[#EFE3DD] rounded-xl p-4">
                  {carta.mensagem}
                </p>

                <div className="space-y-2 pt-2 border-t border-[#EFE3DD]">
                  <label
                    htmlFor={`resp-${carta.id}`}
                    className="block text-xs font-semibold text-[#1F3A27]"
                  >
                    Retorno do RH para a colaboradora (opcional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id={`resp-${carta.id}`}
                      type="text"
                      value={valorResposta}
                      onChange={(e) =>
                        setRespostas((prev) => ({ ...prev, [carta.id]: e.target.value }))
                      }
                      placeholder="Ex.: Aprovado! Alinhamos suas pausas com a gestão."
                      className="flex-1 rounded-control border border-[#DDD0CA] bg-white px-3.5 py-2 text-sm text-[#2B2829] focus:outline-none focus:ring-2 focus:ring-[#294D33]/40"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={salvandoId === carta.id}
                        onClick={() => handleAtualizar(carta, "EM_ANALISE")}
                        className="fl-btn fl-btn--sm fl-btn--secondary cursor-pointer"
                      >
                        Em análise
                      </button>
                      <button
                        type="button"
                        disabled={salvandoId === carta.id}
                        onClick={() => handleAtualizar(carta, "ATENDIDA")}
                        className="fl-btn fl-btn--sm fl-btn--primary inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send size={13} aria-hidden="true" />
                        <span>{salvandoId === carta.id ? "Salvando..." : "Marcar como atendida"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
