import React, { useState, useMemo } from 'react';
import { 
  Globe,
  Code,
  Smartphone,
  TrendingUp, 
  Sparkles,
  Printer,
  Box,
  Wrench,
  GraduationCap,
  BookOpen,
  ArrowUpRight,
  Check,
  Search,
  MessageCircle,
  Layers,
  Zap,
  ShieldCheck,
  SlidersHorizontal,
  ChevronRight,
  X,
  ExternalLink,
  Cpu,
  BarChart3,
  Shirt,
  Award,
  ShoppingCart,
  Info
} from 'lucide-react';
import { SERVICES, SERVICE_CATEGORIES } from '../data/agencyData.ts';
import { useApp } from '../context/AppContext.tsx';

// High-resolution photography mapping for each category banner
const CATEGORY_BACKGROUNDS: Record<string, string> = {
  web: '/src/assets/images/portfolio_ecommerce_app_1791837821275.jpg',
  software: '/src/assets/images/hero_software_dev_1791750101061.jpg',
  marketing: '/src/assets/images/portfolio_social_campaign_1791837844540.jpg',
  soporte: '/src/assets/images/case_study_analytics_1791738081226.jpg',
  personalizados: '/src/assets/images/hero_sublimacion_textil_1791750133160.jpg',
  formacion: '/src/assets/images/hero_formacion_academica_1791750085127.jpg',
};

const AREA_PORTAL_LINKS: Record<string, { label: string; to: string; secondaryLabel?: string; secondaryTo?: string }> = {
  personalizados: {
    label: 'Abrir Catálogo Interactivo',
    to: '/catalogo',
    secondaryLabel: 'Emprender con KB',
    secondaryTo: '/emprender-espana',
  },
  marketing: {
    label: 'Explorar KB Creative Gallery',
    to: '/portafolio-creativo',
  },
  web: {
    label: 'Entrar a KB Web Showroom',
    to: '/portafolio-web',
  },
  software: {
    label: 'Explorar KB Tech Lab',
    to: '/portafolio-tecnologico',
  },
  formacion: {
    label: 'Abrir KB Learning Library',
    to: '/guias-interactivas',
  },
  soporte: {
    label: 'Ir a KB Soporte & Tickets',
    to: '/soporte',
  },
};

// Official styling configurations for each of the 6 areas
const CATEGORY_THEMES: Record<string, {
  name: string;
  hexColor: string;
  textColor: string;
  badge: string;
  dotColor: string;
  accentBorder: string;
  accentGradient: string;
  iconBg: string;
  glowColor: string;
}> = {
  web: {
    name: 'KB Web & Ecommerce',
    hexColor: '#F4C430',
    textColor: '#171717',
    badge: 'bg-[#F4C430] text-[#171717] border-[#F4C430]',
    dotColor: 'bg-[#171717]',
    accentBorder: 'group-hover:border-[#F4C430]',
    accentGradient: 'from-[#F4C430] via-amber-400 to-yellow-300',
    iconBg: 'bg-[#F4C430]/20 text-[#171717] group-hover:bg-[#F4C430]',
    glowColor: 'rgba(244, 196, 48, 0.12)',
  },
  software: {
    name: 'KB Software & Automatización',
    hexColor: '#B9DF16',
    textColor: '#171717',
    badge: 'bg-[#B9DF16] text-[#171717] border-[#B9DF16]',
    dotColor: 'bg-[#171717]',
    accentBorder: 'group-hover:border-[#B9DF16]',
    accentGradient: 'from-[#B9DF16] via-lime-400 to-lime-300',
    iconBg: 'bg-[#B9DF16]/20 text-[#171717] group-hover:bg-[#B9DF16]',
    glowColor: 'rgba(185, 223, 22, 0.14)',
  },
  marketing: {
    name: 'KB Marketing & Diseño',
    hexColor: '#D74778',
    textColor: '#FFFFFF',
    badge: 'bg-[#D74778] text-white border-[#D74778]',
    dotColor: 'bg-white',
    accentBorder: 'group-hover:border-[#D74778]',
    accentGradient: 'from-[#D74778] via-pink-500 to-rose-400',
    iconBg: 'bg-[#D74778]/15 text-[#D74778] group-hover:bg-[#D74778] group-hover:text-white',
    glowColor: 'rgba(215, 71, 120, 0.12)',
  },
  soporte: {
    name: 'KB Soporte Técnico',
    hexColor: '#59636F',
    textColor: '#FFFFFF',
    badge: 'bg-[#59636F] text-white border-[#59636F]',
    dotColor: 'bg-white',
    accentBorder: 'group-hover:border-[#59636F]',
    accentGradient: 'from-[#59636F] via-slate-500 to-slate-400',
    iconBg: 'bg-[#59636F]/15 text-[#59636F] group-hover:bg-[#59636F] group-hover:text-white',
    glowColor: 'rgba(89, 99, 111, 0.12)',
  },
  personalizados: {
    name: 'KB Personalizados',
    hexColor: '#28D6BF',
    textColor: '#171717',
    badge: 'bg-[#28D6BF] text-[#171717] border-[#28D6BF]',
    dotColor: 'bg-[#171717]',
    accentBorder: 'group-hover:border-[#28D6BF]',
    accentGradient: 'from-[#28D6BF] via-teal-400 to-cyan-300',
    iconBg: 'bg-[#28D6BF]/20 text-[#171717] group-hover:bg-[#28D6BF]',
    glowColor: 'rgba(40, 214, 191, 0.15)',
  },
  formacion: {
    name: 'KB Talleres & Formación',
    hexColor: '#8064C4',
    textColor: '#FFFFFF',
    badge: 'bg-[#8064C4] text-white border-[#8064C4]',
    dotColor: 'bg-white',
    accentBorder: 'group-hover:border-[#8064C4]',
    accentGradient: 'from-[#8064C4] via-purple-500 to-indigo-400',
    iconBg: 'bg-[#8064C4]/15 text-[#8064C4] group-hover:bg-[#8064C4] group-hover:text-white',
    glowColor: 'rgba(128, 100, 196, 0.12)',
  },
};

interface ServicesSectionProps {
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ 
  selectedCategory,
  onCategoryChange 
}) => {
  const { navigate, buildWhatsAppUrl } = useApp();
  const [internalCategory, setInternalCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mousePositions, setMousePositions] = useState<{ [key: string]: { x: number; y: number } }>({});

  const activeCategory = selectedCategory !== undefined ? selectedCategory : internalCategory;

  const handleCategoryClick = (id: string) => {
    if (onCategoryChange) {
      onCategoryChange(id);
    } else {
      setInternalCategory(id);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, id: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePositions(prev => ({
      ...prev,
      [id]: {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }));
  };

  const filteredServices = useMemo(() => {
    return SERVICES.filter((service) => {
      const matchesCategory = activeCategory === 'all' || service.categoryId === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery = !q || 
        service.title.toLowerCase().includes(q) || 
        service.shortDescription.toLowerCase().includes(q) ||
        service.deliverables.some(d => d.toLowerCase().includes(q)) ||
        service.kpi.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const getCategoryCount = (categoryId: string) => {
    if (categoryId === 'all') return SERVICES.length;
    return SERVICES.filter(s => s.categoryId === categoryId).length;
  };

  const getServiceIcon = (iconName: string) => {
    const props = { className: "w-5 h-5 transition-transform duration-300 group-hover:scale-110" };
    switch (iconName) {
      case 'Globe': return <Globe {...props} />;
      case 'ShoppingCart': return <ShoppingCart {...props} />;
      case 'Code': return <Code {...props} />;
      case 'Smartphone': return <Smartphone {...props} />;
      case 'Cpu': return <Cpu {...props} />;
      case 'TrendingUp': return <TrendingUp {...props} />;
      case 'Sparkles': return <Sparkles {...props} />;
      case 'Wrench': return <Wrench {...props} />;
      case 'ShieldCheck': return <ShieldCheck {...props} />;
      case 'Printer': return <Printer {...props} />;
      case 'Box': return <Box {...props} />;
      case 'GraduationCap': return <GraduationCap {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      default: return <Sparkles {...props} />;
    }
  };

  const getWhatsAppServiceLink = (serviceTitle: string) => {
    const message = `¡Hola KB Taller Creativo! Me gustaría solicitar información y cotización sobre el servicio: "${serviceTitle}". ¿Podríamos revisar detalles?`;
    return buildWhatsAppUrl(message);
  };

  const currentCategoryMeta = SERVICE_CATEGORIES.find(c => c.id === activeCategory);
  const currentPortalLink = AREA_PORTAL_LINKS[activeCategory];

  return (
    <section id="servicios" className="relative py-24 md:py-32 border-b border-[#E9EAEC] overflow-hidden bg-[#F7F4EE]">
      {/* Ambient background glow accents in Turquesa KB */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-[#28D6BF]/8 via-[#F7F4EE]/20 to-transparent pointer-events-none blur-3xl -z-10" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 bg-[#B9DF16]/6 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 -left-24 w-96 h-96 bg-[#8064C4]/6 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header matching Brand Architecture */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#171717] mb-3">
              <span className="tracking-wide uppercase text-[11px] font-bold text-[#171717]">Arquitectura de Servicios</span>
              <span className="text-neutral-300" aria-hidden="true">·</span>
              <span className="text-neutral-600 font-semibold">Propuesta Oficial KB</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#171717] [text-wrap:balance] leading-[1.15]">
              Un color para cada área.
            </h2>
            <p className="text-base sm:text-lg font-medium text-neutral-600 mt-2">
              Nombres claros para que encuentres exactamente lo que necesitas.
            </p>
          </div>

          <div className="lg:max-w-sm flex flex-col gap-3">
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              El turquesa representa a todo KB. Los colores de las áreas funcionan como acentos para orientarte, sin convertir cada servicio en una marca independiente.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-neutral-700">
              <button
                type="button"
                onClick={() => navigate('/catalogo')}
                className="inline-flex items-center gap-1 text-[#171717] hover:text-[#20BEA8] underline underline-offset-4 cursor-pointer"
              >
                <span>Catálogo Personalizados</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-neutral-300" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('/soporte')}
                className="inline-flex items-center gap-1 text-[#171717] hover:text-[#20BEA8] underline underline-offset-4 cursor-pointer"
              >
                <span>KB Soporte</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Category Showcase Banner */}
        {activeCategory !== 'all' && currentCategoryMeta && (
          <div className="mb-8 relative overflow-hidden rounded-2xl border border-[#E9EAEC] bg-white shadow-sm transition-all duration-500">
            <div className="grid grid-cols-1 md:grid-cols-12 items-center">
              
              {/* Category Info */}
              <div className="p-6 md:p-8 md:col-span-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-2">
                  <span 
                    className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-md border"
                    style={{
                      backgroundColor: currentCategoryMeta.hexColor,
                      color: currentCategoryMeta.textColor,
                      borderColor: currentCategoryMeta.hexColor,
                    }}
                  >
                    Área Oficial KB
                  </span>
                  <span className="text-xs font-mono text-neutral-500">
                    {filteredServices.length} servicios disponibles
                  </span>
                </div>
                
                <h3 className="text-xl md:text-2xl font-extrabold text-[#171717] mb-2 tracking-tight">
                  {currentCategoryMeta.name}
                </h3>
                
                <p className="text-sm text-neutral-700 leading-relaxed max-w-xl font-medium">
                  {currentCategoryMeta.description}
                </p>

                {currentCategoryMeta.note && (
                  <div className="mt-3.5 p-3 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC] flex items-start gap-2.5 text-xs text-neutral-700">
                    <Info className="w-4 h-4 text-[#171717] shrink-0 mt-0.5" />
                    <p className="italic leading-relaxed">{currentCategoryMeta.note}</p>
                  </div>
                )}

                {currentPortalLink && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate(currentPortalLink.to)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                      style={{
                        backgroundColor: currentCategoryMeta.hexColor,
                        color: currentCategoryMeta.textColor,
                      }}
                    >
                      <span>{currentPortalLink.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    {currentPortalLink.secondaryLabel && currentPortalLink.secondaryTo && (
                      <button
                        type="button"
                        onClick={() => navigate(currentPortalLink.secondaryTo!)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#171717] text-[#28D6BF] hover:bg-black transition-all cursor-pointer"
                      >
                        <span>{currentPortalLink.secondaryLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Category Visual Thumbnail */}
              <div className="md:col-span-4 h-44 md:h-full min-h-[170px] relative overflow-hidden border-t md:border-t-0 md:border-l border-[#E9EAEC]">
                <img 
                  src={CATEGORY_BACKGROUNDS[activeCategory] || '/src/assets/images/hero_agency_workspace_1791738071569.jpg'}
                  alt={currentCategoryMeta.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        )}

        {/* Filter Pills with Official Hex Colors */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 pb-4 border-b border-[#E9EAEC]">
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            {SERVICE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              const count = getCategoryCount(category.id);
              const isDarkText = category.textColor === '#171717';

              return (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  className={`group relative px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 border ${
                    isActive
                      ? 'shadow-md scale-[1.02]'
                      : 'bg-white hover:bg-neutral-50 text-neutral-700 border-[#E9EAEC]'
                  }`}
                  style={
                    isActive 
                      ? {
                          backgroundColor: category.hexColor,
                          color: category.textColor,
                          borderColor: category.hexColor,
                        }
                      : {}
                  }
                >
                  <span 
                    className="w-2.5 h-2.5 rounded-full shrink-0" 
                    style={{ backgroundColor: category.hexColor }} 
                  />
                  <span>{category.shortName}</span>
                  <span 
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono transition-colors ${
                      isActive 
                        ? (isDarkText ? 'bg-black/15 text-[#171717]' : 'bg-white/20 text-white')
                        : 'bg-neutral-100 text-neutral-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative flex-1 lg:max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar servicio o tecnología..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-2 text-xs bg-white border border-[#E9EAEC] rounded-xl focus:outline-none focus:border-[#28D6BF] focus:ring-2 focus:ring-[#28D6BF]/20 transition-all text-[#171717]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Services Cards Grid */}
        {filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredServices.map((service, index) => {
              const theme = CATEGORY_THEMES[service.categoryId] || CATEGORY_THEMES.web;
              const pos = mousePositions[service.id];

              return (
                <div
                  key={service.id}
                  onMouseMove={(e) => handleMouseMove(e, service.id)}
                  className={`shine-hover-effect group relative p-6 sm:p-7 bg-white border border-[#E9EAEC] rounded-2xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-black/5 ${theme.accentBorder} overflow-hidden`}
                >
                  {/* Spotlight Radial Glow */}
                  {pos && (
                    <div 
                      className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
                      style={{
                        background: `radial-gradient(350px circle at ${pos.x}px ${pos.y}px, ${theme.glowColor}, transparent 70%)`
                      }}
                    />
                  )}

                  {/* Top Expanding Accent Line in Area Color */}
                  <div 
                    className="absolute top-0 left-0 right-0 h-1 w-0 group-hover:w-full transition-all duration-500" 
                    style={{ backgroundColor: theme.hexColor }}
                  />

                  <div>
                    {/* Header: Icon & Area Pill */}
                    <div className="flex items-center justify-between mb-5">
                      <div 
                        className="w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 shadow-2xs border border-[#E9EAEC]"
                        style={{
                          backgroundColor: `${theme.hexColor}20`,
                          color: '#171717',
                        }}
                      >
                        {getServiceIcon(service.iconName)}
                      </div>

                      <div className="flex items-center gap-2">
                        <span 
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-2xs"
                          style={{
                            backgroundColor: theme.hexColor,
                            color: theme.textColor,
                            borderColor: theme.hexColor,
                          }}
                        >
                          <span 
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: theme.textColor }} 
                          />
                          {theme.name.replace('KB ', '')}
                        </span>
                        <span className="text-xs font-mono font-bold text-neutral-300 group-hover:text-neutral-500 transition-colors">
                          0{index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-[#171717] tracking-tight mb-2.5 leading-snug">
                      {service.title}
                    </h3>

                    {/* Short Description */}
                    <p className="text-xs text-neutral-600 leading-relaxed mb-6 font-normal">
                      {service.shortDescription}
                    </p>

                    {/* Key Deliverables */}
                    <div className="space-y-2 mb-6 border-t border-neutral-100 pt-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Entregables Incluidos
                      </div>
                      {service.deliverables.slice(0, 3).map((item, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-start gap-2.5 text-xs text-neutral-600 group/item hover:text-neutral-900 transition-colors"
                        >
                          <div 
                            className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{
                              backgroundColor: `${theme.hexColor}25`,
                              color: '#171717',
                            }}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                          <span className="leading-snug">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom KPI & Actions */}
                  <div className="pt-4 border-t border-neutral-100">
                    <div className="mb-4 flex items-center justify-between bg-[#F7F4EE] p-2.5 rounded-xl border border-[#E9EAEC] transition-colors">
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-[#171717] shrink-0" />
                        <span className="text-[11px] font-medium text-neutral-500">Métrica:</span>
                      </div>
                      <span className="text-[11px] font-bold text-[#171717] truncate max-w-[190px]">
                        {service.kpi}
                      </span>
                    </div>

                    {/* Actions: Direct WhatsApp Quotation */}
                    <div>
                      <a
                        href={getWhatsAppServiceLink(service.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 bg-[#28D6BF] hover:bg-[#20BEA8] text-[#171717] text-xs font-bold rounded-xl inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs hover:shadow-md hover:shadow-[#28D6BF]/25 group/wa"
                      >
                        <MessageCircle className="w-4 h-4 fill-[#171717]/20" />
                        <span>Solicitar Cotización por WhatsApp</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover/wa:translate-x-0.5 group-hover/wa:-translate-y-0.5 transition-transform" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E9EAEC]">
            <Search className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-neutral-800 mb-1">No se encontraron servicios</h3>
            <p className="text-xs text-neutral-500 mb-4">Intenta ajustar tu búsqueda o selecciona otra de las 6 áreas.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                handleCategoryClick('all');
              }}
              className="px-4 py-2 bg-[#171717] text-[#28D6BF] text-xs font-bold rounded-xl hover:bg-black transition-colors cursor-pointer"
            >
              Ver todas las áreas
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
