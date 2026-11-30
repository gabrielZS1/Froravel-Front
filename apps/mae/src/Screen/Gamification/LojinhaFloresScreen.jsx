import React, { useState } from 'react';
import { Share2, Copy } from 'lucide-react';
import { getApiBase } from '@floravel/shared';

const RECOMPENSAS = [
  {
    id: 'desconto-50',
    custo: 15,
    titulo: 'Consulta Social com 50% de Desconto',
    descricao:
      'Cupom para reduzir pela metade o valor da sua próxima sessão individual com psicóloga parceira.',
    categoria: 'Apoio Clínico',
    image: '/img/lojinha/lojinha-apoio-clinico.jpg',
    alt: 'Ilustração botânica editorial de apoio clínico',
  },
  {
    id: 'sessao-gratuita-1',
    custo: 20,
    titulo: '1 Sessão Individual Gratuita',
    descricao:
      'Atendimento psicológico individual de 50 minutos 100% custeado pelo Fundo Solidário Florável.',
    categoria: 'Fundo Solidário',
    image: '/img/lojinha/lojinha-fundo-solidario.jpg',
    alt: 'Ilustração botânica editorial do Fundo Solidário',
  },
  {
    id: 'pacote-2-sessoes',
    custo: 30,
    titulo: 'Pacote Acompanhamento: 2 Sessões Gratuitas',
    descricao:
      'Duas sessões individuais para acompanhamento quinzenal contínuo com a mesma especialista.',
    categoria: 'Cuidado Contínuo',
    image: '/img/lojinha/lojinha-cuidado-continuo.jpg',
    alt: 'Ilustração botânica editorial de cuidado contínuo',
  },
  {
    id: 'kit-bem-estar',
    custo: 40,
    titulo: 'Kit Acolhimento Completo + 2 Sessões',
    descricao:
      'Inclui 2 sessões individuais gratuitas, acesso prioritário às rodas temáticas e guia perinatal exclusivo.',
    categoria: 'Pacote Completo',
    image: '/img/lojinha/lojinha-pacote-completo.jpg',
    alt: 'Ilustração botânica editorial do Kit Acolhimento Completo',
  },
];

function gerarVoucher() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `FLR-${code}`;
}

export default function LojinhaFloresScreen({
  flowersCount = 12,
  onSpendFlowers,
  onOpenInvite,
  onGoToNetwork,
}) {
  const [resgates, setResgates] = useState(() => {
    try {
      const saved = localStorage.getItem('floravel_resgates_flores');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [feedback, setFeedback] = useState('');
  const [copiadoCodigo, setCopiadoCodigo] = useState('');

  const [resgatandoId, setResgatandoId] = useState('');

  const handleResgatar = async (item) => {
    if (flowersCount < item.custo || resgatandoId) return;

    let novoVoucher = {
      id: `${item.id}-${Date.now()}`,
      titulo: item.titulo,
      custo: item.custo,
      codigo: gerarVoucher(),
      data: new Date().toLocaleDateString('pt-BR'),
    };
    let novoSaldoServidor;

    try {
      const token = localStorage.getItem('floravel_jwt');
      const sessao = JSON.parse(localStorage.getItem('floravel_mae_sessao') || '{}');
      const maeId = sessao?.perfilId || sessao?.usuarioId;

      if (token && maeId) {
        setResgatandoId(item.id);
        const res = await fetch(`${getApiBase()}/api/maes/${encodeURIComponent(maeId)}/flores/resgatar`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            recompensaId: item.id,
            titulo: item.titulo,
            custo: item.custo,
          }),
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          setFeedback(payload?.message || 'Não foi possível concluir o resgate agora.');
          setTimeout(() => setFeedback(''), 5000);
          return;
        }
        const data = await res.json();
        if (typeof data.saldoFlores === 'number') {
          novoSaldoServidor = data.saldoFlores;
        }
        if (data.resgate) {
          novoVoucher = {
            id: data.resgate.id || novoVoucher.id,
            titulo: data.resgate.titulo || item.titulo,
            custo: data.resgate.custo || item.custo,
            codigo: data.resgate.codigoVoucher || novoVoucher.codigo,
            data: data.resgate.dataResgate
              ? new Date(data.resgate.dataResgate).toLocaleDateString('pt-BR')
              : novoVoucher.data,
          };
        }
      }
    } catch {
      // fallback local caso esteja offline/demo
    } finally {
      setResgatandoId('');
    }

    if (onSpendFlowers) {
      onSpendFlowers(item.custo, novoSaldoServidor);
    }

    const atualizados = [novoVoucher, ...resgates];
    setResgates(atualizados);
    try {
      localStorage.setItem('floravel_resgates_flores', JSON.stringify(atualizados));
    } catch {}

    setFeedback(`Recompensa "${item.titulo}" resgatada com sucesso. Seu código: ${novoVoucher.codigo}`);
    setTimeout(() => setFeedback(''), 5000);
  };

  const copiarVoucher = (codigo) => {
    navigator.clipboard?.writeText(codigo).catch(() => {});
    setCopiadoCodigo(codigo);
    setTimeout(() => setCopiadoCodigo(''), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-7 pb-12 font-dmsans">
      {/* Cabeçalho seguindo o padrão editorial de Canal de Denúncias */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-fraunces font-normal text-[#1F3A27]">
            Clube & Lojinha de Flores
          </h1>
          <p className="text-base sm:text-lg text-[#4A5E4D] leading-relaxed max-w-2xl">
            Troque as flores acumuladas com seus registros e indicações por sessões gratuitas e benefícios de cuidado na Florável.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenInvite}
          className="fl-btn fl-btn--primary shrink-0 self-start sm:self-auto"
        >
          <Share2 size={16} />
          <span>Indicar mãe (+3 Flores)</span>
        </button>
      </header>

      {/* Card de Saldo */}
      <section className="rounded-[18px] bg-[#F5ECE3] border border-[#EADBCB] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src="/img/lojinha/lojinha-saldo.jpg"
            alt="Ilustração botânica do saldo de flores"
            className="w-24 h-24 sm:w-28 sm:h-28 object-contain mix-blend-multiply shrink-0 -my-2"
          />
          <div>
            <p className="text-sm sm:text-base font-medium text-[#4A5E4D]">Seu Saldo Disponível</p>
            <p className="mt-0.5 text-[2.25rem] sm:text-[2.75rem] leading-none font-fraunces font-normal tracking-[-0.02em] text-[#1F3A27] tabular-nums">
              {flowersCount} {flowersCount === 1 ? 'Flor' : 'Flores'}
            </p>
          </div>
        </div>

        <div className="text-sm sm:text-[15px] text-[#4A5E4D] max-w-sm leading-relaxed sm:pl-6 sm:border-l sm:border-[#E2CFBC]">
          Cada mãe indicada soma <strong className="text-[#1F3A27]">+3 Flores</strong> no seu saldo na hora. A partir de 15 flores você já pode resgatar benefícios.
        </div>
      </section>

      {feedback && (
        <div role="status" className="fl-notice fl-notice--success fl-sprout text-[15px] font-medium">
          <span>{feedback}</span>
        </div>
      )}

      {/* Catálogo de Recompensas */}
      <section className="space-y-5">
        <h2 className="text-xl sm:text-2xl font-fraunces font-normal text-[#1F3A27]">
          Recompensas Disponíveis
        </h2>

        <div className="fl-stagger grid grid-cols-1 md:grid-cols-2 gap-5">
          {RECOMPENSAS.map((item) => {
            const podeResgatar = flowersCount >= item.custo;
            const faltam = Math.max(0, item.custo - flowersCount);

            return (
              <div
                key={item.id}
                className={`fl-lift rounded-[18px] border p-6 sm:p-7 flex flex-col justify-between gap-6 ${
                  podeResgatar
                    ? 'bg-[#FFFDFC] border-[#C9DDCB] shadow-[0_1px_1px_rgba(43,40,41,.04),0_10px_28px_-18px_rgba(41,77,51,.35)]'
                    : 'bg-[#FFFDFC] border-[#E4DAD5] shadow-[0_1px_1px_rgba(43,40,41,.04)]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="w-20 h-20 sm:w-[88px] sm:h-[88px] object-contain mix-blend-multiply shrink-0 -my-1 -ml-1"
                        loading="lazy"
                      />
                      <span className="text-sm sm:text-[15px] font-medium text-[#4A5E4D]">
                        {item.categoria}
                      </span>
                    </div>

                    <span className="fl-tag text-[14px] bg-[#F7E6EC] text-[#1F3A27] shrink-0 tabular-nums">
                      <img src="/icons/rosa.png" alt="" aria-hidden="true" className="w-4 h-4 object-contain" />
                      {item.custo} Flores
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-fraunces font-normal text-[#1F3A27]">
                      {item.titulo}
                    </h3>
                    <p className="text-base text-[#4A5E4D] leading-relaxed mt-1.5">
                      {item.descricao}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E4DAD5] flex items-center justify-between gap-3">
                  {podeResgatar ? (
                    <>
                      <span className="text-sm font-semibold text-[#294D33]">
                        Disponível para resgate
                      </span>
                      <button
                        type="button"
                        onClick={() => handleResgatar(item)}
                        className="fl-btn fl-btn--primary"
                      >
                        Trocar {item.custo} Flores
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-sm sm:text-base text-[#4A5E4D]">
                        Faltam <strong className="text-[#1F3A27]">{faltam}</strong> {faltam === 1 ? 'flor' : 'flores'}
                      </span>
                      <button
                        type="button"
                        onClick={onOpenInvite}
                        className="fl-btn fl-btn--secondary"
                      >
                        Ganhar flores
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Meus Vouchers Resgatados */}
      <section className="fl-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-fraunces font-normal text-[#1F3A27]">
              Meus Vouchers Resgatados
            </h2>
            <p className="text-xs text-[#4A5E4D]">
              Apresente o código na Rede de Apoio ao agendar sua consulta.
            </p>
          </div>
          {onGoToNetwork && (
            <button
              type="button"
              onClick={onGoToNetwork}
              className="text-xs font-bold text-[#294D33] hover:underline cursor-pointer self-start sm:self-auto"
            >
              Ir para Rede de Apoio
            </button>
          )}
        </div>

        {resgates.length === 0 ? (
          <div className="py-8 text-center text-xs sm:text-sm text-[#4A5E4D] border border-dashed border-[#E4DAD5] rounded-lg">
            Você ainda não resgatou nenhuma recompensa. Acumule 15 flores para liberar o primeiro benefício.
          </div>
        ) : (
          <div className="space-y-2.5">
            {resgates.map((r) => (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#FCF7F9] border border-[#E4DAD5]"
              >
                <div>
                  <p className="text-sm font-bold text-[#1F3A27]">{r.titulo}</p>
                  <p className="text-xs text-[#4A5E4D]">
                    Resgatado em {r.data} · {r.custo} Flores
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => copiarVoucher(r.codigo)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E4DAD5] text-xs font-mono font-bold text-[#1F3A27] hover:bg-[#F1E6E1] transition cursor-pointer self-start sm:self-auto"
                >
                  <span>{copiadoCodigo === r.codigo ? 'Copiado!' : r.codigo}</span>
                  <Copy size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
