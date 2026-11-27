import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  Rocket,
  User,
  Shield,
  Wrench,
  BookOpen,
  LogOut,
  Sparkles,
  ShoppingBag,
  Palette,
  Globe,
  Cpu,
  GraduationCap,
} from 'lucide-react';
import { Logo } from './Logo.tsx';
import { useApp } from '../context/AppContext.tsx';

interface NavbarProps {
  onOpenProjectModal: () => void;
}

interface SubMenuItem {
  label: string;
  to: string;
  hash?: string;
  categoryFilter?: string;
}

interface ServiceMenuGroup {
  id: string;
  title: string;
  color: string;
  icon: React.ReactNode;
  items: SubMenuItem[];
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenProjectModal }) => {
  const {
    currentPath,
    navigate,
    user,
    isStaff,
    staffProfile,
    setAuthModalOpen,
    logout,
    setSelectedCategory,
    cartCount,
    setCartDrawerOpen,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileExpandedGroup, setMobileExpandedGroup] = useState<string | null>('personalizados');
  const [activeSection, setActiveSection] = useState('inicio');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const serviceGroups: ServiceMenuGroup[] = [
    {
      id: 'personalizados',
      title: 'Personalizados',
      color: '#28D6BF',
      icon: <ShoppingBag className="w-3.5 h-3.5" />,
      items: [
        { label: 'Catálogo interactivo', to: '/catalogo' },
        { label: 'Compra individual', to: '/catalogo?mode=comprar' },
        { label: 'Compra al mayor', to: '/catalogo?mode=emprender' },
        { label: 'Colección Navidad', to: '/navidad' },
        { label: 'Emprender con KB', to: '/emprender-espana' },
      ],
    },
    {
      id: 'identidad',
      title: 'Identidad visual',
      color: '#D74778',
      icon: <Palette className="w-3.5 h-3.5" />,
      items: [
        { label: 'Portafolio creativo', to: '/portafolio-creativo' },
        { label: 'Proyectos realizados', to: '/', hash: 'portafolio', categoryFilter: 'marketing' },
        { label: 'Experiencias de clientes', to: '/', hash: 'testimonios' },
      ],
    },
    {
      id: 'web',
      title: 'Desarrollo web',
      color: '#F4C430',
      icon: <Globe className="w-3.5 h-3.5" />,
      items: [
        { label: 'Portafolio de páginas web', to: '/portafolio-web' },
        { label: 'Proyectos realizados', to: '/', hash: 'portafolio', categoryFilter: 'web' },
      ],
    },
    {
      id: 'software',
      title: 'Software y plataformas',
      color: '#B9DF16',
      icon: <Cpu className="w-3.5 h-3.5" />,
      items: [
        { label: 'Microaplicaciones', to: '/microaplicaciones' },
        { label: 'CRM', to: '/crm' },
        { label: 'Automatizaciones', to: '/automatizaciones' },
        { label: 'Integraciones', to: '/portafolio-tecnologico?tab=integraciones' },
        { label: 'Portafolio tecnológico', to: '/portafolio-tecnologico' },
      ],
    },
    {
      id: 'formacion',
      title: 'Talleres y formación',
      color: '#8064C4',
      icon: <GraduationCap className="w-3.5 h-3.5" />,
      items: [
        { label: 'Guías interactivas', to: '/guias-interactivas' },
        { label: 'Biblioteca digital', to: '/guias-interactivas?tab=biblioteca' },
      ],
    },
    {
      id: 'soporte',
      title: 'Soporte técnico',
      color: '#59636F',
      icon: <Wrench className="w-3.5 h-3.5" />,
      items: [
        { label: 'Soporte técnico', to: '/soporte' },
        { label: 'Solicitar asistencia', to: '/soporte?tab=asistencia' },
        { label: 'Consultar ticket', to: '/soporte?tab=consultar' },
        { label: 'Planes y suscripciones', to: '/soporte?tab=planes' },
      ],
    },
  ];

  // Detect currently visible section on scroll when on homepage
  useEffect(() => {
    if (currentPath !== '/') return;
    const sectionIds = ['inicio', 'servicios', 'portafolio', 'testimonios'];
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const element = document.getElementById(sectionIds[i]);
        if (element && scrollPosition >= element.offsetTop) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  // Close popovers on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesDropdownOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSubItemClick = (item: SubMenuItem) => {
    setServicesDropdownOpen(false);
    setMobileMenuOpen(false);
    if (item.categoryFilter) {
      setSelectedCategory(item.categoryFilter);
    }
    navigate(item.to, item.hash ? { hash: item.hash } : undefined);
  };

  const handleHomeNav = (sectionId: string) => {
    setServicesDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/', { hash: sectionId });
  };

  const isServicesActive =
    (currentPath === '/' && activeSection === 'servicios') ||
    [
      '/catalogo',
      '/navidad',
      '/portafolio-creativo',
      '/portafolio-web',
      '/portafolio-tecnologico',
      '/guias-interactivas',
      '/soporte',
    ].includes(currentPath);

  const isEmprenderActive =
    currentPath === '/emprender-espana' || currentPath === '/emprender-venezuela';

  return (
    <header className="sticky top-0 z-40 bg-[#F7F4EE]/92 backdrop-blur-md border-b border-[#E9EAEC] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand wordmark with monogram logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 flex items-center group"
        >
          <Logo size={32} showWordmark={true} />
        </a>

        {/* Zone 2: Navigation links preserving pill design + Services interactive mega-dropdown + Emprender */}
        <nav
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[#E9EAEC]/60 border border-[#E9EAEC] shadow-2xs"
          aria-label="Navegación principal"
        >
          {/* Inicio */}
          <button
            type="button"
            onClick={() => handleHomeNav('inicio')}
            className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
              currentPath === '/' && activeSection === 'inicio'
                ? 'text-[#171717] bg-white shadow-xs'
                : 'text-neutral-600 hover:text-[#171717] hover:bg-white/80'
            }`}
          >
            <span>Inicio</span>
          </button>

          {/* Servicios with Elegant Interactive Mega-Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setServicesDropdownOpen((prev) => !prev)}
              aria-expanded={servicesDropdownOpen}
              aria-haspopup="true"
              className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer flex items-center gap-1 ${
                isServicesActive || servicesDropdownOpen
                  ? 'text-[#171717] bg-white shadow-xs'
                  : 'text-neutral-600 hover:text-[#171717] hover:bg-white/80'
              }`}
            >
              <span>Servicios</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  servicesDropdownOpen ? 'rotate-180 text-[#28D6BF]' : 'text-neutral-400'
                }`}
              />
            </button>

            {servicesDropdownOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[740px] max-w-[92vw] bg-white rounded-3xl border border-[#E9EAEC] shadow-2xl p-5 z-50 animate-fadeIn">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E9EAEC]">
                  <div>
                    <p className="text-xs font-bold text-[#171717]">
                      Ecosistema KB Taller Creativo · 6 Áreas
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Accede directamente a catálogos, portafolios, biblioteca digital y soporte técnico.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleHomeNav('servicios')}
                    className="text-[11px] font-bold text-[#171717] hover:text-[#20BEA8] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>Ver vista general</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {serviceGroups.map((group) => (
                    <div
                      key={group.id}
                      className="p-3 rounded-2xl bg-[#F7F4EE]/70 border border-[#E9EAEC]/80 hover:border-neutral-300 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-2.5">
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: group.color,
                            color: ['#F4C430', '#B9DF16', '#28D6BF'].includes(group.color)
                              ? '#171717'
                              : '#FFFFFF',
                          }}
                        >
                          {group.icon}
                        </span>
                        <span className="text-xs font-bold text-[#171717] leading-tight">
                          {group.title}
                        </span>
                      </div>

                      <ul className="space-y-1">
                        {group.items.map((sub) => (
                          <li key={sub.label}>
                            <button
                              type="button"
                              onClick={() => handleSubItemClick(sub)}
                              className="w-full text-left px-2 py-1 rounded-lg text-[11px] font-medium text-neutral-600 hover:text-[#171717] hover:bg-white transition-all flex items-center justify-between group/sub cursor-pointer"
                            >
                              <span>{sub.label}</span>
                              <ArrowUpRight className="w-3 h-3 opacity-0 group-hover/sub:opacity-100 text-[#28D6BF] transition-opacity" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Portafolio */}
          <button
            type="button"
            onClick={() => handleHomeNav('portafolio')}
            className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${
              currentPath === '/' && activeSection === 'portafolio'
                ? 'text-[#171717] bg-white shadow-xs'
                : 'text-neutral-600 hover:text-[#171717] hover:bg-white/80'
            }`}
          >
            Portafolio
          </button>

          {/* KB Experiences */}
          <button
            type="button"
            onClick={() => handleHomeNav('testimonios')}
            className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${
              currentPath === '/' && activeSection === 'testimonios'
                ? 'text-[#171717] bg-white shadow-xs'
                : 'text-neutral-600 hover:text-[#171717] hover:bg-white/80'
            }`}
          >
            Experiencias
          </button>

          {/* Emprender — Highlighted in Corporate KB Style (Direct to Wholesale Catalog) */}
          <button
            type="button"
            onClick={() => {
              setServicesDropdownOpen(false);
              navigate('/emprender-espana');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
              isEmprenderActive
                ? 'bg-[#171717] text-[#28D6BF] shadow-xs'
                : 'bg-[#171717] text-white hover:text-[#28D6BF] shadow-2xs'
            }`}
          >
            <Rocket className="w-3 h-3 text-[#28D6BF]" />
            <span>Emprender</span>
          </button>
        </nav>

        {/* Zone 3: Discreet Sign-In + Primary Action CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#E9EAEC] hover:border-[#28D6BF] text-xs font-semibold text-[#171717] transition-all cursor-pointer whitespace-nowrap"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Cuenta'}
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-[#171717] text-[#28D6BF] flex items-center justify-center text-[10px] font-bold">
                    {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">
                  {staffProfile?.name.split(' ')[0] || user.displayName?.split(' ')[0] || 'Mi cuenta'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl border border-[#E9EAEC] shadow-xl p-2 z-50 animate-fadeIn">
                  <div className="px-3 py-2 border-b border-[#E9EAEC] mb-1">
                    <p className="text-xs font-bold text-[#171717] truncate">
                      {staffProfile?.name || user.displayName || 'Usuario KB'}
                    </p>
                    <p className="text-[11px] text-neutral-500 truncate">
                      {isStaff ? staffProfile?.title || 'Equipo KB Taller Creativo' : 'Cliente autenticado'}
                    </p>
                  </div>

                  {isStaff && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('/admin');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#171717] hover:bg-[#F7F4EE] flex items-center gap-2 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-[#28D6BF]" />
                        <span>KB Control Center</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          navigate('/panel-tecnico');
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#171717] hover:bg-[#F7F4EE] flex items-center gap-2 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5 text-[#59636F]" />
                        <span>Panel Técnico KB Soporte</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      navigate('/guias-interactivas?tab=library');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 hover:bg-[#F7F4EE] flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#8064C4]" />
                    <span>Mi Biblioteca Digital</span>
                  </button>

                  <div className="pt-1 mt-1 border-t border-[#E9EAEC]">
                    <button
                      type="button"
                      onClick={async () => {
                        setUserDropdownOpen(false);
                        await logout();
                        if (currentPath === '/admin' || currentPath === '/panel-tecnico') {
                          navigate('/');
                        }
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-2 text-xs font-semibold text-neutral-600 hover:text-[#171717] rounded-xl hover:bg-[#E9EAEC]/70 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Iniciar sesión</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="relative p-2 text-[#171717] bg-white border border-[#E9EAEC] hover:border-[#28D6BF] rounded-xl transition-all cursor-pointer shrink-0"
            aria-label={`Abrir carrito global (${cartCount} artículos)`}
            title="Carrito global"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#171717] text-[#28D6BF] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProjectModal}
            className="px-4 py-2 text-xs font-bold text-[#171717] bg-[#28D6BF] hover:bg-[#20BEA8] rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer shadow-xs hover:shadow-md hover:shadow-[#28D6BF]/25 group"
          >
            <span>Solicitar Cotización</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* Mobile menu trigger + global cart */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="relative p-2 bg-white border border-[#E9EAEC] text-[#171717] rounded-lg cursor-pointer"
            aria-label={`Carrito global (${cartCount})`}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#171717] text-[#28D6BF] text-[9px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/emprender-espana')}
            className="px-3 py-1.5 text-[11px] font-bold bg-[#171717] text-[#28D6BF] rounded-lg whitespace-nowrap cursor-pointer"
          >
            Emprender
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-neutral-800 hover:text-[#28D6BF] transition-colors rounded-lg hover:bg-[#E9EAEC]/70 focus:outline-none cursor-pointer"
            aria-label="Abrir menú de navegación"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown with compact Services accordions */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#E9EAEC] bg-[#F7F4EE] px-5 py-4 space-y-3 max-h-[82vh] overflow-y-auto animate-fadeIn">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleHomeNav('inicio')}
              className="py-2 px-3 rounded-xl bg-white border border-[#E9EAEC] text-xs font-semibold text-[#171717] text-center"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => handleHomeNav('portafolio')}
              className="py-2 px-3 rounded-xl bg-white border border-[#E9EAEC] text-xs font-semibold text-[#171717] text-center"
            >
              Portafolio
            </button>
            <button
              type="button"
              onClick={() => handleHomeNav('testimonios')}
              className="py-2 px-3 rounded-xl bg-white border border-[#E9EAEC] text-xs font-semibold text-[#171717] text-center"
            >
              Experiencias
            </button>
          </div>

          {/* 6 Areas Submenus */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-neutral-500 px-1 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#28D6BF]" />
              <span>Servicios por Área</span>
            </p>
            {serviceGroups.map((group) => {
              const isExpanded = mobileExpandedGroup === group.id;
              return (
                <div key={group.id} className="bg-white rounded-xl border border-[#E9EAEC] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setMobileExpandedGroup(isExpanded ? null : group.id)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-[#171717]"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: group.color }}
                      />
                      <span>{group.title}</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-neutral-400 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-2.5 pt-1 border-t border-[#E9EAEC] space-y-1 bg-[#F7F4EE]/50">
                      {group.items.map((sub) => (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => handleSubItemClick(sub)}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-neutral-700 hover:bg-white hover:text-[#171717] flex items-center justify-between"
                        >
                          <span>{sub.label}</span>
                          <ArrowUpRight className="w-3 h-3 text-neutral-400" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex flex-col gap-2 border-t border-[#E9EAEC]">
            {user ? (
              <div className="flex flex-col gap-1.5">
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="w-full py-2.5 px-3 text-xs font-bold text-white bg-[#171717] rounded-xl flex items-center justify-center gap-2"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#28D6BF]" />
                    <span>Abrir KB Control Center</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await logout();
                  }}
                  className="w-full py-2 text-xs font-semibold text-rose-600 bg-white border border-[#E9EAEC] rounded-xl"
                >
                  Cerrar sesión ({user.displayName?.split(' ')[0] || 'Cuenta'})
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-2.5 text-xs font-semibold text-[#171717] bg-white border border-[#E9EAEC] rounded-xl flex items-center justify-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Iniciar sesión</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenProjectModal();
              }}
              className="w-full text-center py-2.5 text-xs font-bold text-[#171717] bg-[#28D6BF] hover:bg-[#20BEA8] rounded-xl shadow-xs"
            >
              Solicitar Cotización
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
