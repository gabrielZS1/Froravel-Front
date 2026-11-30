import { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Volume2, VolumeX, ChevronDown } from "lucide-react";
import FloravelLogo from "../Common/FloravelLogo";
import { useAccessibility } from "../Accessibility/AccessibilityContext";


const navLinks = [
  { label: "Início", path: "/" },
  { label: "Sobre", path: "/sobre" },
  { label: "Explorar", path: "/explorar" },
  { label: "Contato", path: "/contato" },
];

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [portalDropdownOpen, setPortalDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setPortalDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const {
    isSpeaking,
    readPageOverview,
    fontScaleIndex,
    fontScaleText,
    increaseFontSize,
    decreaseFontSize,
    openAccessibilityModal,
  } = useAccessibility();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const goTo = (id) => (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      return navigate("/", { state: { scrollTo: id } });
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header 
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled 
            ? "bg-[#FCF7F9]/94 backdrop-blur-md shadow-xs border-b border-[#E8A9BB]/30 py-2.5 sm:py-3" 
            : "bg-transparent py-3 sm:py-4"
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-3 sm:px-6 lg:px-8 gap-2 sm:gap-4">
          
          {/* ========================================================
              1. LOGOTIPO OFICIAL FLORÁVEL (COM FOTO LOGO.PNG)
          ======================================================== */}
          <a 
            href="#inicio" 
            onClick={goTo("inicio")}
            className="group flex items-center transition-transform duration-300 hover:scale-[1.02] shrink-0"
            aria-label="Florável - Página Inicial"
          >
            <FloravelLogo />
          </a>

          {/* ========================================================
              2. NAVEGAÇÃO CENTRAL EDITORIAL (PÍLULA ENXUTA COM FONTE MAIOR)
          ======================================================== */}
          <nav className="liquid-glass hidden lg:flex items-center gap-1 rounded-[14px] p-1.5 shrink-0" aria-label="Navegação principal">
            {navLinks.map(({ label, path }) => {
              const isActive = pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative inline-flex items-center min-h-[42px] px-[1.125rem] text-[15.5px] font-semibold rounded-control cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#F4DDE5] text-[#1F3A27] shadow-[inset_0_0_0_1px_rgba(232,169,187,.6),0_1px_2px_rgba(122,46,58,.08)]"
                      : "text-[#4A5E4D] hover:text-[#1F3A27] hover:bg-white/70"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* ========================================================
              3. GRUPO DE AÇÕES & ACESSIBILIDADE À DIREITA (NUNCA CORTA)
          ======================================================== */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            
{/* MENU DROPDOWN DE CONEXÃO DIRETA COM OS 3 PORTAIS */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setPortalDropdownOpen(!portalDropdownOpen)}
                className="hidden md:inline-flex items-center gap-2 min-h-[42px] px-4 rounded-control bg-[#F4DDE5] hover:bg-[#EFCCD7] text-[#1F3A27] text-[14px] font-semibold border border-[#E3BAC7] shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_1px_2px_rgba(122,46,58,.08)] cursor-pointer"
                aria-expanded={portalDropdownOpen}
                aria-label="Abrir menu de acesso aos portais da plataforma"
              >
                <span>Acessar Portais</span>
                <ChevronDown size={15} aria-hidden="true" className={`transition-transform duration-200 ${portalDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Menu Suspenso dos 3 Portais Integrados */}
              {portalDropdownOpen && (
                <div className="fl-pop absolute right-0 mt-2 w-[21rem] bg-[#FFFDFC] rounded-[14px] shadow-[0_2px_6px_rgba(43,40,41,.06),0_24px_48px_-20px_rgba(31,58,39,.32)] border border-[#E4DAD5] p-2 z-50 text-left space-y-0.5">
                  <div className="px-3 pt-2 pb-2.5 border-b border-[#EFE6E1] mb-1">
                    <p className="text-[12.5px] font-medium text-[#4A5E4D]">
                      Escolha seu ambiente de acesso
                    </p>
                  </div>

                  {/* 1. Espaço da Mãe */}
                  <Link
                    to="/login?perfil=mae"
                    onClick={() => setPortalDropdownOpen(false)}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-control hover:bg-[#F7EEF1] group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-semibold text-[#1F3A27] group-hover:text-[#294D33]">
                        Espaço da Mãe
                      </p>
                      <p className="text-[12.5px] text-[#5A5254] leading-snug mt-0.5">
                        Diário emocional, triagem EPDS, rodas e rede de apoio solidária
                      </p>
                    </div>
                  </Link>

                  {/* 2. Portal do Terapeuta */}
                  <Link
                    to="/login?perfil=terapeuta"
                    onClick={() => setPortalDropdownOpen(false)}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-control hover:bg-[#F7EEF1] group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-semibold text-[#1F3A27] group-hover:text-[#294D33]">
                        Portal do Terapeuta
                      </p>
                      <p className="text-[12.5px] text-[#5A5254] leading-snug mt-0.5">
                        Agenda clínica, mães atendidas e sala de acolhimento
                      </p>
                    </div>
                  </Link>

                  {/* 3. Dashboard RH Corporativo */}
                  <Link
                    to="/login?perfil=rh"
                    onClick={() => setPortalDropdownOpen(false)}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-control hover:bg-[#F7EEF1] group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-semibold text-[#1F3A27] group-hover:text-[#294D33]">
                        Dashboard RH
                      </p>
                      <p className="text-[12.5px] text-[#5A5254] leading-snug mt-0.5">
                        Gestão de licenças, relatórios de saúde e faturamento
                      </p>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* LINK ENTRAR / LOGIN */}
            <Link 
              to="/login" 
              className="liquid-button inline-flex items-center min-h-[42px] rounded-control px-4 text-[14px] font-semibold text-[#1F3A27] font-sans whitespace-nowrap"
            >
              Entrar
            </Link>

            {/* BOTÃO CTA AUTOAVALIAÇÃO */}
            <a
              href="#inicio"
              onClick={goTo("inicio")}
              className="fl-btn fl-btn--primary hidden md:inline-flex min-h-[42px] px-5 text-[14px] shrink-0"
            >
              <span>Autoavaliação</span>
            </a>

            {/* BOTÃO MENU MOBILE (HAMBÚRGUER) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 text-[#294D33] hover:bg-[#F4DDE5] rounded-control cursor-pointer shrink-0 ml-0.5"
              aria-label={mobileMenuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

        </div>

        {/* ========================================================
            4. MENU MOBILE DROPDOWN COM CONTROLES DE ACESSIBILIDADE
        ======================================================== */}
        {mobileMenuOpen && (
          <div className="xl:hidden mt-3 max-h-[calc(100dvh-4.5rem)] overflow-y-auto bg-[#FCF7F9] border-b border-[#E8A9BB]/40 px-5 py-5 shadow-xl space-y-4 animate-fadeIn">

            {/* Ações principais: primeiro item do menu, sem precisar rolar */}
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="liquid-button flex-1 inline-flex items-center justify-center min-h-[48px] text-[15px] font-semibold text-[#1F3A27] rounded-control"
              >
                Entrar
              </Link>
              <a
                href="#inicio"
                onClick={goTo("inicio")}
                className="fl-btn fl-btn--primary flex-1 min-h-[48px]"
              >
                Autoavaliação
              </a>
            </div>

            {/* Barra de Acessibilidade no Mobile */}
            <div className="liquid-chip rounded-[14px] p-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#294D33] flex items-center gap-1.5">
                Acessibilidade
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={readPageOverview}
                  className="p-2 min-h-[36px] rounded-[8px] border border-[#E4DAD5] bg-white/70 hover:bg-white text-[#3A3537]"
                  aria-label={isSpeaking ? "Parar leitura de voz" : "Ouvir audiodescrição da página"}
                >
                  {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                </button>
                <button
                  type="button"
                  onClick={decreaseFontSize}
                  className="min-h-[36px] min-w-[36px] px-2.5 text-[13px] font-semibold rounded-[8px] border border-[#E4DAD5] bg-white/70 hover:bg-white text-[#3A3537]"
                  aria-label="Diminuir fonte"
                >
                  A-
                </button>
                <span className="text-xs font-bold text-stone-600">{fontScaleText}</span>
                <button
                  type="button"
                  onClick={increaseFontSize}
                  className="min-h-[36px] min-w-[36px] px-2.5 text-[13px] font-semibold rounded-[8px] border border-[#E4DAD5] bg-white/70 hover:bg-white text-[#3A3537]"
                  aria-label="Aumentar fonte"
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); openAccessibilityModal(); }}
                  className="min-h-[36px] text-[13px] font-semibold px-3 bg-[#F4DDE5] text-[#1F3A27] rounded-[8px] border border-[#E3BAC7] ml-1"
                >
                  Opções
                </button>
              </div>
            </div>

            {/* Links de Navegação */}
            <nav className="flex flex-col space-y-1 text-left">
              {navLinks.map(({ label, path }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[46px] px-3 text-[16px] font-semibold rounded-control flex items-center justify-between ${
                    pathname === path
                      ? "bg-[#F4DDE5] text-[#294D33] font-bold"
                      : "text-[#294D33] hover:bg-[#F4DDE5]/60"
                  }`}
                >
                  <span>{label}</span>
                </Link>
              ))}
            </nav>

            {/* Ações Mobile - Acesso aos 3 Portais Integrados */}
            <div className="pt-3 border-t border-[#E8A9BB]/30 flex flex-col gap-2">
              <p className="text-[12.5px] font-medium text-[#5A5254] text-left px-1">
                Acessar Plataformas:
              </p>

              <Link
                to="/login?perfil=mae"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[46px] px-4 text-left text-[14px] font-semibold text-[#1F3A27] bg-[#F7E6EC] border border-[#EED3DC] rounded-control flex items-center justify-between"
              >
                <span>Espaço da Mãe</span>
                <span className="text-[12px] text-[#3B6845] font-semibold">Acessar</span>
              </Link>

              <Link
                to="/login?perfil=terapeuta"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[46px] px-4 text-left text-[14px] font-semibold text-[#1F3A27] bg-[#EBF3EE] border border-[#D3DFD4] rounded-control flex items-center justify-between"
              >
                <span>Portal do Terapeuta</span>
                <span className="text-[12px] text-[#3B6845] font-semibold">Acessar</span>
              </Link>

              <Link
                to="/login?perfil=rh"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[46px] px-4 text-left text-[14px] font-semibold text-[#1F3A27] bg-[#F5ECE3] border border-[#EADBCB] rounded-control flex items-center justify-between"
              >
                <span>Dashboard RH Corporativo</span>
                <span className="text-[12px] text-[#634325] font-semibold">Acessar</span>
              </Link>
            </div>

          </div>
        )}
      </header>


    </>
  );
}
