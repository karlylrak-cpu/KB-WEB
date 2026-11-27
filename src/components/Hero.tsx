import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  ArrowUpRight, 
  ChevronLeft, 
  ChevronRight, 
  Code,
  Globe,
  Printer,
  TrendingUp,
  Wrench,
  GraduationCap,
  Sparkles,
  Zap,
  CheckCircle2,
  Layers,
  Cpu
} from 'lucide-react';
import { Logo } from './Logo.tsx';
import { SERVICE_CATEGORIES, BRAND_COLORS } from '../data/agencyData.ts';

interface HeroProps {
  onOpenProjectModal: () => void;
  onSelectCategory?: (category: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenProjectModal, onSelectCategory }) => {
  // Mini carousel state for bottom strip
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);

  // Main card mouse spotlight position
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isMainHovered, setIsMainHovered] = useState(false);

  const previewItems = [
    {
      id: 'studio',
      type: 'image',
      image: '/src/assets/images/hero_agency_workspace_1791738071569.jpg',
      alt: 'Taller creativo y estudio de trabajo KB',
      label: 'Taller Creativo',
      meta: 'Tecnología, diseño y producción',
    },
    {
      id: 'strategy',
      type: 'text',
      tag: 'IDENTIDAD KB',
      title: 'Una Sola Marca',
      description: 'Seis áreas especializadas y soluciones a la carta en un mismo taller.',
    },
    {
      id: 'software',
      type: 'image',
      image: '/src/assets/images/case_study_analytics_1791738081226.jpg',
      alt: 'Desarrollo de software y automatizaciones',
      label: 'Software & CRM',
      meta: 'React, Node & automatización',
    },
    {
      id: 'personalizados',
      type: 'image',
      image: '/src/assets/images/case_study_sublimation_1791739628959.jpg',
      alt: 'Sublimación textil y merchandising corporativo',
      label: 'Personalizados & Taller',
      meta: 'Sublimación, textil y grabado',
    },
    {
      id: 'branding',
      type: 'image',
      image: '/src/assets/images/case_study_branding_1791738090225.jpg',
      alt: 'Branding y diseño de packaging',
      label: 'Marketing & Diseño',
      meta: 'Identidad visual y contenido',
    },
  ];

  // Auto advance carousel with pause on hover
  useEffect(() => {
    if (isCarouselHovered) return;
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev >= previewItems.length - 3 ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(interval);
  }, [isCarouselHovered, previewItems.length]);

  const handlePrev = () => {
    setCarouselIndex((prev) => (prev === 0 ? previewItems.length - 3 : prev - 1));
  };

  const handleNext = () => {
    setCarouselIndex((prev) => (prev >= previewItems.length - 3 ? 0 : prev + 1));
  };

  const handleCategoryClick = (categoryId: string) => {
    if (onSelectCategory) {
      onSelectCategory(categoryId);
    }
    const elem = document.getElementById('servicios');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setMousePos({ x, y });
  };

  const visibleItems = [
    previewItems[(carouselIndex) % previewItems.length],
    previewItems[(carouselIndex + 1) % previewItems.length],
    previewItems[(carouselIndex + 2) % previewItems.length],
  ];

  // 6 Keys connecting computing and creativity (Page 3, Rule 04)
  const keyboardKeys = SERVICE_CATEGORIES.filter(c => c.id !== 'all');

  return (
    <section id="inicio" className="relative pt-6 pb-12 md:pt-8 md:pb-16 bg-[#F7F4EE] border-b border-[#E9EAEC] overflow-hidden">
      
      {/* Ambient Turquesa KB subtle background glow */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-[#28D6BF]/8 rounded-full blur-[140px] pointer-events-none" aria-hidden="true" />
      <div className="absolute bottom-5 right-10 w-96 h-96 bg-[#B9DF16]/5 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Bento Grid layout matching brand structure */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 lg:gap-4 items-stretch">
          
          {/* LEFT COLUMN: 2 Category Blocks with Photographic Backgrounds */}
          <div className="order-2 md:order-1 md:col-span-3 flex flex-col gap-3.5 lg:gap-4">
            
            {/* Block 1: KB Web & Ecommerce (#F4C430) */}
            <button
              onClick={() => handleCategoryClick('web')}
              className="relative flex-1 min-h-[190px] md:min-h-[265px] rounded-3xl p-5 lg:p-7 flex flex-col justify-between text-left overflow-hidden border border-[#E9EAEC] hover:border-[#F4C430] transition-all duration-500 group shadow-xs hover:shadow-xl cursor-pointer transform hover:-translate-y-1"
            >
              <img
                src="/src/assets/images/portfolio_ecommerce_app_1791837821275.jpg"
                alt="KB Web & Ecommerce"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 filter saturate-[1.1]"
              />

              <div 
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/35 group-hover:from-black/95 group-hover:via-black/65 transition-colors duration-500"
                aria-hidden="true" 
              />

              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4C430] text-[#171717] text-[11px] font-bold tracking-wide shadow-xs">
                  <Globe className="w-3.5 h-3.5 text-[#171717]" />
                  <span>Web & Ecommerce</span>
                </span>
                <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-90 group-hover:opacity-100 group-hover:bg-[#F4C430] group-hover:text-[#171717] group-hover:rotate-12 transition-all duration-300 shadow-xs">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-amber-200/90 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F4C430] animate-ping inline-block" />
                  <span>Tiendas · Catálogos · Reservas</span>
                </div>
                <span className="block text-xl lg:text-2xl font-extrabold tracking-tight text-white group-hover:text-amber-100 transition-colors leading-tight drop-shadow-sm">
                  Web &<br />Ecommerce
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-white/80 font-medium group-hover:text-white transition-colors">
                  <span>Explorar soluciones web</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </button>

            {/* Block 2: KB Software & Automatización (#B9DF16) */}
            <button
              onClick={() => handleCategoryClick('software')}
              className="relative flex-1 min-h-[190px] md:min-h-[265px] rounded-3xl p-5 lg:p-7 flex flex-col justify-between text-left overflow-hidden border border-[#E9EAEC] hover:border-[#B9DF16] transition-all duration-500 group shadow-xs hover:shadow-xl cursor-pointer transform hover:-translate-y-1"
            >
              <img
                src="/src/assets/images/hero_software_dev_1791750101061.jpg"
                alt="KB Software & Automatización"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 filter saturate-[1.1]"
              />

              <div 
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/35 group-hover:from-black/95 group-hover:via-black/65 transition-colors duration-500"
                aria-hidden="true" 
              />

              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B9DF16] text-[#171717] text-[11px] font-bold tracking-wide shadow-xs">
                  <Code className="w-3.5 h-3.5 text-[#171717]" />
                  <span>Software & Automatización</span>
                </span>
                <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-90 group-hover:opacity-100 group-hover:bg-[#B9DF16] group-hover:text-[#171717] group-hover:rotate-12 transition-all duration-300 shadow-xs">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-lime-200/90 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B9DF16] animate-ping inline-block" />
                  <span>Sistemas · Integraciones · CRM</span>
                </div>
                <span className="block text-xl lg:text-2xl font-extrabold tracking-tight text-white group-hover:text-lime-100 transition-colors leading-tight drop-shadow-sm">
                  Software &<br />Automatización
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-white/80 font-medium group-hover:text-white transition-colors">
                  <span>Ver plataformas a medida</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </button>
          </div>

          {/* CENTER COLUMN: Main Content Card + Bottom 3-Card Carousel */}
          <div className="order-1 md:order-2 md:col-span-6 flex flex-col gap-3.5 lg:gap-4">
            
            {/* MAIN HERO CARD */}
            <div 
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsMainHovered(true)}
              onMouseLeave={() => setIsMainHovered(false)}
              className="relative bg-white rounded-3xl p-6 sm:p-9 lg:p-11 border border-[#E9EAEC] shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col items-center text-center overflow-hidden group"
            >
              
              {/* Dynamic Mouse Spotlight with Turquesa KB subtle aura */}
              <div 
                className="absolute inset-0 pointer-events-none transition-opacity duration-500 ease-out"
                style={{
                  opacity: isMainHovered ? 1 : 0.45,
                  background: `radial-gradient(600px circle at ${mousePos.x}% ${mousePos.y}%, rgba(40, 214, 191, 0.12), rgba(185, 223, 22, 0.04) 40%, transparent 80%)`,
                }}
                aria-hidden="true"
              />

              {/* Geometric Blueprint / Craft background */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-[0.05] flex items-center justify-center overflow-hidden"
                aria-hidden="true"
              >
                <svg viewBox="0 0 800 600" className="w-[120%] h-[120%] text-[#171717]" fill="none" stroke="currentColor" strokeWidth="1">
                  <g className="animate-slow-spin origin-center">
                    <circle cx="400" cy="300" r="220" strokeDasharray="6 6" />
                    <circle cx="400" cy="300" r="140" />
                    <line x1="180" y1="300" x2="620" y2="300" strokeWidth="0.5" />
                    <line x1="400" y1="80" x2="400" y2="520" strokeWidth="0.5" />
                  </g>
                  <g className="animate-reverse-slow-spin origin-center">
                    <circle cx="400" cy="300" r="320" strokeDasharray="3 8" />
                    <rect x="260" y="160" width="280" height="280" strokeWidth="0.5" strokeDasharray="4 4" />
                  </g>
                </svg>
              </div>

              {/* Brand Logo with Turquesa KB Glow */}
              <div className="relative z-10 flex flex-col items-center mb-3">
                <div className="relative group-hover:scale-105 transition-transform duration-300">
                  <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-[#28D6BF]/30 via-[#B9DF16]/20 to-[#28D6BF]/30 blur-sm opacity-80 group-hover:opacity-100 transition-opacity" />
                  <div className="relative">
                    <Logo size={44} showWordmark={false} />
                  </div>
                </div>
                <span className="text-base sm:text-lg font-bold tracking-tight text-[#171717] mt-2">
                  KB Taller Creativo
                </span>
              </div>

              {/* Kicker badge from Guide Page 1 */}
              <div className="relative z-10 flex flex-col items-center gap-2 mb-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7F4EE] border border-[#E9EAEC] text-[11px] font-bold text-[#171717] tracking-wider uppercase shadow-2xs hover:border-[#28D6BF]/60 transition-all cursor-default">
                  <span className="w-2 h-2 rounded-full bg-[#28D6BF] animate-pulse" />
                  <span>Damos identidad a tus ideas</span>
                </div>
                <span className="text-[11px] font-medium text-neutral-500">
                  Una sola marca · Seis áreas · Soluciones a la carta
                </span>
              </div>

              {/* Headline */}
              <h1 className="relative z-10 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#171717] leading-[1.18] mb-4 [text-wrap:balance]">
                Tecnología, diseño, comunicación y creaciones personalizadas en un mismo taller.
              </h1>

              {/* Subhead */}
              <p className="relative z-10 text-xs sm:text-sm text-neutral-600 max-w-xl leading-relaxed mb-6 sm:mb-7">
                Creamos, resolvemos y te impulsamos: soluciones a la medida para ti, tu marca o tu negocio.
              </p>

              {/* Buttons with Turquesa KB styling */}
              <div className="relative z-10 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 mb-6">
                <button
                  onClick={onOpenProjectModal}
                  className="relative group/btn overflow-hidden inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs sm:text-sm font-bold text-[#171717] bg-[#28D6BF] hover:bg-[#20BEA8] rounded-xl shadow-md hover:shadow-xl hover:shadow-[#28D6BF]/25 transition-all duration-300 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span className="relative z-10">Solicitar Cotización</span>
                  <ArrowRight className="w-4 h-4 relative z-10 group-hover/btn:translate-x-1 transition-transform" />
                </button>
                
                <a
                  href="#servicios"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#171717] hover:text-[#171717] px-4 py-3 rounded-xl border border-[#E9EAEC] hover:border-neutral-400 bg-[#F7F4EE]/70 hover:bg-white transition-all cursor-pointer shadow-2xs"
                >
                  <span>Explorar las 6 Áreas</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
                </a>
              </div>

              {/* Acceso Rápido por Área */}
              <div className="relative z-10 pt-4 border-t border-[#E9EAEC] w-full">
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#28D6BF]" />
                    <span>Acceso Rápido por Área</span>
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">1 Taller · 6 Áreas</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2">
                  {keyboardKeys.map((key) => {
                    return (
                      <button
                        key={key.id}
                        onClick={() => handleCategoryClick(key.id)}
                        className="group/key py-2.5 px-2 rounded-xl border border-[#E9EAEC] transition-all duration-200 text-center flex items-center justify-center cursor-pointer shadow-2xs hover:shadow-md hover:-translate-y-0.5"
                        style={{
                          backgroundColor: key.hexColor,
                          color: key.textColor,
                        }}
                      >
                        <span className="text-[11px] font-bold truncate max-w-full leading-tight">
                          {key.shortName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* BOTTOM PREVIEW STRIP / CAROUSEL WITH 3 ITEMS */}
            <div 
              onMouseEnter={() => setIsCarouselHovered(true)}
              onMouseLeave={() => setIsCarouselHovered(false)}
              className="relative flex flex-col gap-2"
            >
              <div className="relative flex items-center">
                <button
                  onClick={handlePrev}
                  className="absolute -left-3 sm:-left-4 z-20 w-8 h-8 rounded-full bg-white border border-[#E9EAEC] shadow-md flex items-center justify-center text-neutral-700 hover:text-[#171717] hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  aria-label="Ver anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
                  {visibleItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="group/card bg-white rounded-2xl border border-[#E9EAEC] overflow-hidden h-[125px] sm:h-[138px] shadow-2xs flex flex-col transition-all duration-300 hover:border-[#28D6BF] hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                      onClick={() => {
                        const elem = document.getElementById('servicios');
                        if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      {item.type === 'image' ? (
                        <div className="relative w-full h-full overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.alt || ''}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-2 sm:p-2.5">
                            <span className="text-[10px] sm:text-xs font-bold text-white truncate drop-shadow-xs">
                              {item.label}
                            </span>
                            {item.meta && (
                              <span className="text-[9px] text-white/70 truncate hidden sm:block">
                                {item.meta}
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 sm:p-3.5 flex flex-col justify-center h-full text-left bg-gradient-to-br from-[#F7F4EE] to-white">
                          <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#171717] mb-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#28D6BF]" />
                            <span>{item.tag}</span>
                          </div>
                          <h2 className="text-xs sm:text-sm font-bold text-[#171717] leading-tight mb-1 group-hover/card:text-[#28D6BF] transition-colors">
                            {item.title}
                          </h2>
                          <p className="text-[9px] sm:text-[10px] text-neutral-600 line-clamp-2 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleNext}
                  className="absolute -right-3 sm:-right-4 z-20 w-8 h-8 rounded-full bg-white border border-[#E9EAEC] shadow-md flex items-center justify-center text-neutral-700 hover:text-[#171717] hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  aria-label="Ver siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                {Array.from({ length: previewItems.length - 2 }).map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    onClick={() => setCarouselIndex(dotIdx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      carouselIndex === dotIdx ? 'w-5 bg-[#28D6BF]' : 'w-1.5 bg-neutral-300 hover:bg-neutral-400'
                    }`}
                    aria-label={`Ir al elemento ${dotIdx + 1}`}
                  />
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: 2 Category Blocks with Photographic Backgrounds */}
          <div className="order-3 md:order-3 md:col-span-3 flex flex-col gap-3.5 lg:gap-4">
            
            {/* Block 3: KB Marketing & Diseño (#D74778) */}
            <button
              onClick={() => handleCategoryClick('marketing')}
              className="relative flex-1 min-h-[190px] md:min-h-[265px] rounded-3xl p-5 lg:p-7 flex flex-col justify-between text-left overflow-hidden border border-[#E9EAEC] hover:border-[#D74778] transition-all duration-500 group shadow-xs hover:shadow-xl cursor-pointer transform hover:-translate-y-1"
            >
              <img
                src="/src/assets/images/portfolio_social_campaign_1791837844540.jpg"
                alt="KB Marketing & Diseño"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 filter saturate-[1.1]"
              />

              <div 
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/35 group-hover:from-black/95 group-hover:via-black/65 transition-colors duration-500"
                aria-hidden="true" 
              />

              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D74778] text-white text-[11px] font-bold tracking-wide shadow-xs">
                  <TrendingUp className="w-3.5 h-3.5 text-white" />
                  <span>Marketing & Diseño</span>
                </span>
                <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-90 group-hover:opacity-100 group-hover:bg-[#D74778] group-hover:rotate-12 transition-all duration-300 shadow-xs">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-pink-200/90 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D74778] animate-ping inline-block" />
                  <span>Branding · Ads · Redes</span>
                </div>
                <span className="block text-xl lg:text-2xl font-extrabold tracking-tight text-white group-hover:text-pink-100 transition-colors leading-tight drop-shadow-sm">
                  Marketing &<br />Diseño
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-white/80 font-medium group-hover:text-white transition-colors">
                  <span>Ver identidades y campañas</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </button>

            {/* Block 4: KB Personalizados (#28D6BF) */}
            <button
              onClick={() => handleCategoryClick('personalizados')}
              className="relative flex-1 min-h-[190px] md:min-h-[265px] rounded-3xl p-5 lg:p-7 flex flex-col justify-between text-left overflow-hidden border border-[#E9EAEC] hover:border-[#28D6BF] transition-all duration-500 group shadow-xs hover:shadow-xl cursor-pointer transform hover:-translate-y-1"
            >
              <img
                src="/src/assets/images/hero_sublimacion_textil_1791750133160.jpg"
                alt="KB Personalizados"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 filter saturate-[1.1]"
              />

              <div 
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/35 group-hover:from-black/95 group-hover:via-black/65 transition-colors duration-500"
                aria-hidden="true" 
              />

              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#28D6BF] text-[#171717] text-[11px] font-bold tracking-wide shadow-xs">
                  <Printer className="w-3.5 h-3.5 text-[#171717]" />
                  <span>Personalizados & Taller</span>
                </span>
                <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-90 group-hover:opacity-100 group-hover:bg-[#28D6BF] group-hover:text-[#171717] group-hover:rotate-12 transition-all duration-300 shadow-xs">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-teal-200/90 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#28D6BF] animate-ping inline-block" />
                  <span>Sublimación · Uniformes · Merch</span>
                </div>
                <span className="block text-xl lg:text-2xl font-extrabold tracking-tight text-white group-hover:text-teal-100 transition-colors leading-tight drop-shadow-sm">
                  KB<br />Personalizados
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-white/80 font-medium group-hover:text-white transition-colors">
                  <span>Ver artículos y textiles</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
