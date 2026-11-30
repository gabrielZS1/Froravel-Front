// Conteúdo do menu lateral do Portal do Terapeuta, no mesmo padrão visual do Espaço da Mãe.
// O DashboardLayout coloca este conteúdo fixo ao lado (computador) ou em uma gaveta (celular).
import { NavLink } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import { menuItems } from './menuItems';
import { usePsiAccessibility } from '../Accessibility/PsiAccessibilityContext';

// Item de navegação tipográfico: a folha Florável marca a página atual.
// O NavLink já aplica aria-current="page" no item ativo (.fl-nav-item em floravel-ui.css).
function NavItem({ to, label, onNavigate }) {
  return (
    <NavLink to={to} end onClick={onNavigate} className="fl-nav-item font-dmsans select-none">
      <span className="truncate">{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ onNavigate, onClose, onLogout }) {
  const isLocal =
    typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const landingUrl =
    import.meta.env.VITE_LANDING_URL || (isLocal ? 'http://localhost:5173' : 'https://www.floravel.com.br');
  const { psiProfile } = usePsiAccessibility();

  return (
    <>
      <div className="overflow-y-auto pr-1">
        {/* LOGOTIPO */}
        <div className="flex items-center justify-between px-4 mb-4">
          <NavLink to="/painel" onClick={onNavigate} className="flex items-center gap-3 group">
            <img
              src="/img/fotoheader/logo.png"
              alt="Logo Florável"
              className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-[22px] font-fraunces text-[#294D33] font-bold tracking-wider uppercase transition-opacity duration-300 group-hover:opacity-85">
              FLORÁVEL
            </span>
            <span className="fl-tag bg-[#EBF3ED] text-[#294D33] border border-[#CFDDD1]">
              Psi
            </span>
          </NavLink>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl text-stone-500 hover:bg-stone-100 cursor-pointer"
              aria-label="Fechar menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Atalho para o Portal Principal */}
        <a
          href={landingUrl}
          className="group flex items-center justify-between min-h-[40px] px-3.5 mx-1 mb-5 rounded-control text-[13px] font-semibold text-[#516B55] hover:text-[#1F3A27] bg-[#FCF7F9] hover:bg-[#F7EEF1] border border-[#EADFDA] hover:border-[#E3CBD3]"
          title="Voltar para a Landing Page principal"
        >
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            Portal Principal
          </span>
          <span className="text-[11px] font-medium text-[#8C8386]">Início</span>
        </a>

        <nav className="space-y-0.5" aria-label="Menu do consultório">
          {menuItems.map((item) => (
            <NavItem key={item.path} to={item.path} label={item.name} onNavigate={onNavigate} />
          ))}
        </nav>

        {/* CARD DE ACOLHIMENTO */}
        <div className="mt-6 mx-1 overflow-hidden rounded-card bg-[#F4DDE5] border border-[#EBCBD5]">
          <img
            src="/img/ilustracoes/hero-roda.jpg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="block w-full h-[76px] object-cover object-[50%_40%]"
          />
          <div className="p-4 pt-3.5">
            <p className="font-fraunces text-[17px] leading-snug tracking-[-0.01em] text-[#1F3A27] mb-1">Cuidar de quem cuida.</p>
            <p className="text-[12.5px] text-[#5B4A50] leading-relaxed">
              Um ambiente clínico de acolhimento seguro, para você e para as mães.
            </p>
          </div>
        </div>
      </div>

      {/* RODAPÉ DO PERFIL (CLICÁVEL PARA ABRIR PERFIL & CONFIGURAÇÕES) */}
      <div className="flex items-center justify-between px-2 pt-4 border-t border-stone-100">
        <NavLink
          to="/perfil"
          onClick={onNavigate}
          className="flex items-center gap-3 p-1.5 -ml-1 flex-1 mr-2 min-w-0 rounded-2xl hover:bg-[#F4DDE5]/50 transition group"
          title="Editar Perfil, CRP, Graduações e Medalhas"
        >
          {psiProfile?.fotoUrl ? (
            <img
              src={psiProfile.fotoUrl}
              alt={psiProfile.nome}
              className="w-11 h-11 rounded-full object-cover border border-[#E8A9BB] shadow-2xs shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-[#F4DDE5] text-[#294D33] flex items-center justify-center font-bold text-[15px] border border-[#E8A9BB]/40 shadow-2xs shrink-0">
              HS
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[15px] font-bold text-[#2B2829] group-hover:text-[#294D33] leading-tight truncate">
              {psiProfile?.nome || 'Dra. Helena Souza'}
            </p>
            <p className="text-[12px] text-stone-500 font-medium truncate">
              {psiProfile?.crp || 'CRP 06/142980'} · Ver Perfil
            </p>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={onLogout}
          className="p-2.5 text-[#8C8386] hover:text-red-700 hover:bg-red-50 rounded-control cursor-pointer shrink-0"
          title="Sair da conta"
          aria-label="Sair da conta"
        >
          <LogOut size={20} />
        </button>
      </div>
    </>
  );
}
