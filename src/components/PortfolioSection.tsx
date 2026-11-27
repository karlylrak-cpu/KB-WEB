import React, { useState, useMemo } from 'react';
import { 
  ArrowUpRight, 
  TrendingUp, 
  CheckCircle2, 
  ChevronRight, 
  LayoutGrid, 
  List, 
  Search, 
  Eye, 
  Layers,
  Sparkles,
  Award,
  Clock,
  Building2
} from 'lucide-react';
import { PROJECTS, ProjectItem, SERVICE_CATEGORIES } from '../data/agencyData.ts';
import { useApp } from '../context/AppContext.tsx';

interface PortfolioSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ onSelectProject }) => {
  const { navigate } = useApp();
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'editorial' | 'grid'>('editorial');
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const filterTabs = [
    { id: 'all', label: 'Todos los Trabajos', count: PROJECTS.length, color: '#28D6BF', text: '#171717' },
    { id: 'web', label: 'Web & Ecommerce', count: PROJECTS.filter(p => p.categorySlug === 'web').length, color: '#F4C430', text: '#171717' },
    { id: 'software', label: 'Software & Automatización', count: PROJECTS.filter(p => p.categorySlug === 'software').length, color: '#B9DF16', text: '#171717' },
    { id: 'marketing', label: 'Marketing & Diseño', count: PROJECTS.filter(p => p.categorySlug === 'marketing').length, color: '#D74778', text: '#FFFFFF' },
    { id: 'soporte', label: 'Soporte Técnico', count: PROJECTS.filter(p => p.categorySlug === 'soporte').length, color: '#59636F', text: '#FFFFFF' },
    { id: 'personalizados', label: 'Personalizados', count: PROJECTS.filter(p => p.categorySlug === 'personalizados').length, color: '#28D6BF', text: '#171717' },
    { id: 'formacion', label: 'Talleres & Formación', count: PROJECTS.filter(p => p.categorySlug === 'formacion').length, color: '#8064C4', text: '#FFFFFF' },
  ];

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter((p) => {
      const matchesCategory = activeFilter === 'all' || p.categorySlug === activeFilter;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query || 
        p.title.toLowerCase().includes(query) ||
        p.client.toLowerCase().includes(query) ||
        p.industry.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  const getAreaMeta = (categorySlug: string) => {
    const found = SERVICE_CATEGORIES.find(c => c.id === categorySlug);
    return found || {
      name: 'KB Taller Creativo',
      hexColor: '#28D6BF',
      textColor: '#171717',
    };
  };

  return (
    <section id="portafolio" className="py-20 md:py-28 border-b border-[#E9EAEC] bg-[#F7F4EE] relative overflow-hidden">
      {/* Subtle ambient blur background accents */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-[#28D6BF]/8 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-0 w-80 h-80 bg-[#B9DF16]/6 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-bold text-[#171717] mb-3 tracking-wide uppercase">
              <span>Trabajos & Capacidades</span>
              <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
              <span className="text-neutral-500 font-medium normal-case">Proyectos Reales sin Cifras Inventadas</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#171717] [text-wrap:balance]">
              Nuestro trabajo real en cada disciplina.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-3 max-w-xl leading-relaxed">
              Explora nuestros sistemas propios y entra a los portafolios interactivos especializados de identidad visual, desarrollo web y software.
            </p>
          </div>

          {/* Dedicated Specialized Portfolios Switchboard (Real, Honest Navigation) */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-end">
            <button
              type="button"
              onClick={() => navigate('/portafolio-creativo')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E9EAEC] hover:border-[#D74778] text-xs font-bold text-[#171717] inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#D74778]" />
              <span>KB Creative Gallery</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/portafolio-web')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E9EAEC] hover:border-[#F4C430] text-xs font-bold text-[#171717] inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#F4C430]" />
              <span>KB Web Showroom</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/portafolio-tecnologico')}
              className="px-3.5 py-2 rounded-xl bg-[#171717] text-white hover:bg-black text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#B9DF16]" />
              <span>KB Tech Lab</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B9DF16]" />
            </button>
          </div>
        </div>

        {/* Toolbar: Category Filters, Search Input & Layout Mode Toggles */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8 sm:mb-10 pb-4 sm:pb-5 border-b border-[#E9EAEC]">
          {/* Category Tabs: Fluid wrap & responsive sizing */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              const isDarkText = tab.text === '#171717';
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3 sm:px-3.5 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-1.5 border ${
                    isActive
                      ? 'shadow-sm scale-[1.02]'
                      : 'text-neutral-700 bg-white border-[#E9EAEC] hover:bg-neutral-50'
                  }`}
                  style={
                    isActive 
                      ? {
                          backgroundColor: tab.color,
                          color: tab.text,
                          borderColor: tab.color,
                        }
                      : {}
                  }
                >
                  <span 
                    className="w-2 h-2 rounded-full shrink-0" 
                    style={{ backgroundColor: tab.color }} 
                  />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono transition-colors ${
                      isActive 
                        ? (isDarkText ? 'bg-black/15 text-[#171717]' : 'bg-white/20 text-white')
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + View Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
            {/* Search input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar cliente, tecnología..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-7 py-2 text-xs bg-white border border-[#E9EAEC] rounded-xl focus:outline-none focus:border-[#28D6BF] focus:ring-2 focus:ring-[#28D6BF]/20 transition-colors placeholder:text-neutral-400 text-[#171717]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer p-0.5"
                  aria-label="Limpiar búsqueda"
                >
                  ✕
                </button>
              )}
            </div>

            {/* View Mode Toggle Buttons */}
            <div className="flex items-center p-1 bg-white rounded-xl border border-[#E9EAEC] shrink-0">
              <button
                onClick={() => setViewMode('editorial')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs ${
                  viewMode === 'editorial' ? 'bg-[#F7F4EE] text-[#171717] font-bold' : 'text-neutral-500 hover:text-black'
                }`}
                title="Vista Editorial Desglosada"
              >
                <List className="w-4 h-4" />
                <span className="hidden xl:inline text-[11px]">Detallado</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 sm:p-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs ${
                  viewMode === 'grid' ? 'bg-[#F7F4EE] text-[#171717] font-bold' : 'text-neutral-500 hover:text-black'
                }`}
                title="Vista de Galería en Cuadrícula"
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden xl:inline text-[11px]">Cuadrícula</span>
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-[#E9EAEC]">
            <p className="text-neutral-500 text-sm">No se encontraron proyectos con el criterio seleccionado.</p>
            <button
              onClick={() => { setActiveFilter('all'); setSearchQuery(''); }}
              className="mt-3 px-4 py-2 text-xs font-bold text-[#171717] bg-[#28D6BF] rounded-xl hover:bg-[#20BEA8] transition-colors cursor-pointer"
            >
              Restablecer filtros
            </button>
          </div>
        )}

        {/* 1. EDITORIAL DETAILED VIEW */}
        {viewMode === 'editorial' ? (
          <div className="space-y-12">
            {filteredProjects.map((project, index) => {
              const isReversed = index % 2 === 1;
              const area = getAreaMeta(project.categorySlug);

              return (
                <article
                  key={project.id}
                  className="group shine-hover-effect grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-8 bg-white rounded-3xl border border-[#E9EAEC] hover:border-[#28D6BF] hover:shadow-xl hover:shadow-black/5 transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Visual Thumbnail */}
                  <div
                    className={`lg:col-span-6 overflow-hidden rounded-2xl border border-[#E9EAEC] bg-neutral-100 aspect-[4/3] relative group ${
                      isReversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    {!imageErrors[project.id] ? (
                      <img
                        src={project.image}
                        alt={`Caso de estudio ${project.client} - ${project.title}`}
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(project.id)}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106 group-hover:rotate-0.5"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col justify-center items-center p-8 bg-[#171717] text-white">
                        <span className="text-xs uppercase tracking-widest text-[#28D6BF] mb-2">{project.client}</span>
                        <p className="text-base font-medium text-center">{project.title}</p>
                      </div>
                    )}

                    {/* Category Badge with official area color */}
                    <div 
                      className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-[11px] font-bold border shadow-xs flex items-center gap-2"
                      style={{
                        backgroundColor: area.hexColor,
                        color: area.textColor,
                        borderColor: area.hexColor,
                      }}
                    >
                      <span 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: area.textColor }} 
                      />
                      <span>{project.category}</span>
                    </div>

                    {/* Quick zoom tag */}
                    <div className="absolute bottom-4 right-4 bg-black/75 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] text-white font-mono flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#28D6BF]" />
                      <span>{project.duration}</span>
                    </div>

                    {/* Hover Quick Action Overlay */}
                    <div 
                      onClick={() => onSelectProject(project)}
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5 cursor-pointer"
                    >
                      <span className="text-white text-xs font-semibold flex items-center gap-1.5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                        Ver informe de trabajo completo
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#28D6BF]" />
                      </span>
                    </div>
                  </div>

                  {/* Content & Details */}
                  <div className={`lg:col-span-6 space-y-5 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}>
                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span className="font-bold text-[#171717] px-2.5 py-0.5 rounded-md bg-[#F7F4EE] border border-[#E9EAEC] inline-flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-neutral-600" />
                        {project.client}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-neutral-600">{project.industry}</span>
                    </div>

                    {/* Title & Summary */}
                    <div>
                      <h3 className="text-2xl sm:text-2xl font-bold tracking-tight text-[#171717] mb-2 leading-snug group-hover:text-[#171717] transition-colors duration-200">
                        {project.title}
                      </h3>
                      <p className="text-sm text-neutral-600 leading-relaxed font-normal">
                        {project.summary}
                      </p>
                    </div>

                    {/* Objectives vs Strategies Preview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E9EAEC] text-xs">
                      <div className="p-3 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC] transition-transform duration-200 group-hover:translate-x-0.5 shadow-2xs">
                        <p className="font-bold text-[#171717] mb-1 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#171717]" />
                          Objetivo del Trabajo:
                        </p>
                        <p className="text-neutral-600 leading-relaxed line-clamp-2">
                          {project.objectives[0]}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC] transition-transform duration-200 group-hover:translate-x-0.5 shadow-2xs">
                        <p className="font-bold text-[#171717] mb-1 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#28D6BF]" />
                          Metodología Aplicada:
                        </p>
                        <p className="text-neutral-600 leading-relaxed line-clamp-2">
                          {project.strategies[0]}
                        </p>
                      </div>
                    </div>

                    {/* Key Quantitative Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#E9EAEC]">
                      {project.results.map((res, rIdx) => (
                        <div 
                          key={rIdx} 
                          className="p-2.5 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC] hover:border-[#28D6BF] transition-all duration-200 shadow-2xs"
                        >
                          <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#171717]">
                            {res.value}
                          </div>
                          <div className="text-[10px] text-neutral-500 leading-tight mt-0.5 font-medium">
                            {res.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Button */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        onClick={() => onSelectProject(project)}
                        className="group/btn inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#171717] bg-[#28D6BF] hover:bg-[#20BEA8] rounded-xl transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md hover:shadow-[#28D6BF]/25 hover:scale-102 active:scale-98"
                      >
                        <span>Ver informe de trabajo completo</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-200" />
                      </button>

                      <span className="text-[11px] text-neutral-500 italic">
                        {project.results[0].label}: {project.results[0].value}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* 2. GRID GALLERY VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {filteredProjects.map((project) => {
              const area = getAreaMeta(project.categorySlug);

              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project)}
                  className="group shine-hover-effect bg-white rounded-2xl border border-[#E9EAEC] hover:border-[#28D6BF] hover:shadow-xl hover:shadow-black/5 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer hover:-translate-y-1.5"
                >
                  <div className="aspect-[16/10] overflow-hidden relative bg-neutral-100">
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(project.id)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                    />
                    <div 
                      className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold border shadow-2xs flex items-center gap-1.5"
                      style={{
                        backgroundColor: area.hexColor,
                        color: area.textColor,
                        borderColor: area.hexColor,
                      }}
                    >
                      <span 
                        className="w-1.5 h-1.5 rounded-full" 
                        style={{ backgroundColor: area.textColor }} 
                      />
                      <span>{project.category}</span>
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 bg-black/75 px-2 py-0.5 rounded text-[10px] text-white font-mono">
                      {project.duration}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-medium text-neutral-500 mb-1">
                        {project.client} · <span className="text-neutral-400">{project.industry}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#171717] transition-colors leading-snug line-clamp-2">
                        {project.title}
                      </h3>
                      <p className="text-xs text-neutral-600 mt-2 line-clamp-2 leading-relaxed">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-3.5 mt-3.5 border-t border-[#E9EAEC] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-base font-bold font-mono text-[#171717]">
                          {project.results[0].value}
                        </div>
                        <div className="text-[10px] text-neutral-500 truncate max-w-[130px] sm:max-w-[150px]">
                          {project.results[0].label}
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-[#171717] group-hover:text-[#28D6BF] group-hover:translate-x-0.5 transition-all">
                        Ver trabajo
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Banner */}
        <div className="mt-16 p-6 sm:p-8 bg-[#171717] text-white rounded-3xl border border-neutral-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-[#28D6BF] mb-3">
              <Award className="w-3.5 h-3.5 text-[#28D6BF]" />
              <span>Garantía KB Taller Creativo</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              ¿Tienes en mente un proyecto similar para tu marca?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 mt-2 leading-relaxed">
              Desarrollamos soluciones personalizadas: desde muestras previas sin compromiso en merchandising y prototipos web, hasta diagnósticos de campañas digitales.
            </p>
          </div>

          <div className="relative z-10 shrink-0 w-full sm:w-auto">
            <a
              href="#soluciones-a-la-carta"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-[#171717] bg-[#28D6BF] hover:bg-[#20BEA8] rounded-xl transition-all shadow-md hover:scale-102 active:scale-98"
            >
              <span>Ver Soluciones a la Carta</span>
              <ChevronRight className="w-4 h-4 text-[#171717]" />
            </a>
          </div>

          <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#28D6BF]/15 rounded-full blur-3xl pointer-events-none" />
        </div>
      </div>
    </section>
  );
};
