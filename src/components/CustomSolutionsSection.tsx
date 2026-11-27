import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, MessageCircle, Layers, SlidersHorizontal, Plus, RotateCcw } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/agencyData.ts';

interface CustomSolutionsSectionProps {
  onOpenWhatsApp: (customMsg?: string) => void;
}

export const CustomSolutionsSection: React.FC<CustomSolutionsSectionProps> = ({ onOpenWhatsApp }) => {
  // Preset plans for quick inspiration
  const presets = [
    {
      title: 'Ejemplo Guía',
      desc: 'El ejemplo oficial de la guía de identidad visual.',
      items: ['Identidad Visual', 'Tienda Online', 'Redes Sociales & Contenido', 'Regalos de Marca & Merch'],
    },
    {
      title: 'Pack Lanzamiento',
      desc: 'Ideal para proyectos nuevos que necesitan identidad visual y presencia web.',
      items: ['Identidad Visual', 'Tienda Online', 'Página Web Corporativa'],
    },
    {
      title: 'Pack Ecosistema Digital',
      desc: 'Para empresas que desean acelerar ventas y automatizar procesos comerciales.',
      items: ['Página Web Corporativa', 'Automatización & CRM', 'Campañas Publicitarias (Ads)', 'Soporte Técnico & Redes'],
    },
    {
      title: 'Pack Merch & Eventos',
      desc: 'Producción textil y merchandising con diseño gráfico coordinado para ferias y equipos.',
      items: ['Identidad Visual', 'Uniformes Corporativos', 'Regalos de Marca & Merch'],
    },
  ];

  // Selected items in custom builder (starts empty so user chooses freely)
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const availableOptions = [
    { name: 'Identidad Visual', area: 'Marketing & Diseño', color: '#D74778' },
    { name: 'Tienda Online', area: 'Web & Ecommerce', color: '#F4C430' },
    { name: 'Página Web Corporativa', area: 'Web & Ecommerce', color: '#F4C430' },
    { name: 'Software a Medida', area: 'Software & Automatización', color: '#B9DF16' },
    { name: 'Automatización & CRM', area: 'Software & Automatización', color: '#B9DF16' },
    { name: 'Redes Sociales & Contenido', area: 'Marketing & Diseño', color: '#D74778' },
    { name: 'Campañas Publicitarias (Ads)', area: 'Marketing & Diseño', color: '#D74778' },
    { name: 'Soporte Técnico & Redes', area: 'Soporte Técnico', color: '#59636F' },
    { name: 'Uniformes Corporativos', area: 'Personalizados', color: '#28D6BF' },
    { name: 'Regalos de Marca & Merch', area: 'Personalizados', color: '#28D6BF' },
    { name: 'Talleres de Sublimación', area: 'Talleres & Formación', color: '#8064C4' },
    { name: 'Asesoría Práctica de Negocio', area: 'Talleres & Formación', color: '#8064C4' },
  ];

  const toggleItem = (name: string) => {
    if (selectedItems.includes(name)) {
      setSelectedItems(selectedItems.filter((i) => i !== name));
    } else {
      setSelectedItems([...selectedItems, name]);
    }
  };

  const handleApplyPreset = (items: string[]) => {
    setSelectedItems(items);
  };

  const handleReset = () => {
    setSelectedItems([]);
  };

  const handleRequestQuote = () => {
    if (selectedItems.length === 0) {
      onOpenWhatsApp('¡Hola KB Taller Creativo! Me gustaría asesoría para armar una Solución a la Carta adaptada a las necesidades de mi marca o negocio.');
      return;
    }
    const listString = selectedItems.join(' + ');
    const message = `¡Hola KB Taller Creativo! Me interesa una "Solución a la Carta" personalizada con los siguientes servicios: ${listString}. ¿Podrían prepararme una cotización a medida?`;
    onOpenWhatsApp(message);
  };

  return (
    <section className="py-16 md:py-20 px-4 sm:px-6 max-w-7xl mx-auto" id="soluciones-a-la-carta">
      {/* Signature Module from Visual Identity Guide (Page 3) */}
      <div className="relative rounded-3xl bg-[#28D6BF] text-[#171717] p-8 sm:p-12 lg:p-16 shadow-xl border border-[#20BEA8] overflow-hidden">
        
        {/* Subtle geometric pattern overlay */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#171717 1.5px, transparent 1.5px)`,
            backgroundSize: '24px 24px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Header Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#171717] text-[#28D6BF] text-xs font-black tracking-widest uppercase mb-5 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SOLUCIONES A LA CARTA</span>
          </div>

          {/* Main Statement */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#171717] leading-[1.15] mb-4 [text-wrap:balance]">
            Escuchamos lo que necesitas y combinamos nuestros servicios en un plan pensado para ti, tu marca o tu negocio.
          </h2>

          {/* Guide's featured example caption */}
          <p className="text-sm sm:text-base font-semibold text-[#171717]/80 mb-8 max-w-2xl">
            <span className="font-bold underline underline-offset-4 decoration-[#171717]/40">Ejemplo sugerido en la guía de marca:</span> identidad visual + tienda online + redes sociales + regalos de marca.
          </p>

          {/* Interactive Pack Configurator */}
          <div className="bg-[#F7F4EE] rounded-2xl p-6 sm:p-8 border border-[#171717]/15 shadow-sm text-[#171717]">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[#E9EAEC]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#171717]" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#171717]">
                  Arma tu combinación personalizada ({selectedItems.length} seleccionados)
                </span>
              </div>

              {/* Presets shortcut buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-neutral-500 font-medium hidden md:inline">Plantillas rápidas:</span>
                {presets.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleApplyPreset(p.items)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-[#E9EAEC] hover:border-[#171717] text-[#171717] transition-all cursor-pointer shadow-2xs"
                  >
                    {p.title}
                  </button>
                ))}
                {selectedItems.length > 0 && (
                  <button
                    onClick={handleReset}
                    className="text-[11px] font-semibold px-2 py-1 rounded-lg text-neutral-500 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Limpiar selección"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            {/* Checkable pills representing all disciplines */}
            <div className="flex flex-wrap gap-2 sm:gap-2.5 mb-6">
              {availableOptions.map((opt) => {
                const isSelected = selectedItems.includes(opt.name);
                return (
                  <button
                    key={opt.name}
                    onClick={() => toggleItem(opt.name)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer border ${
                      isSelected
                        ? 'bg-[#171717] text-white border-[#171717] shadow-sm transform -translate-y-0.5'
                        : 'bg-white text-neutral-700 border-[#E9EAEC] hover:border-neutral-400 hover:bg-neutral-50'
                    }`}
                  >
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: opt.color }} 
                    />
                    <span>{opt.name}</span>
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 text-[#28D6BF]" />
                    ) : (
                      <Plus className="w-3 h-3 text-neutral-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Resulting Formula Summary Strip */}
            <div className="p-4 rounded-xl bg-white border border-[#E9EAEC] mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-1.5">
                Tu fórmula seleccionada:
              </span>
              {selectedItems.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[#171717]">
                  {selectedItems.map((item, idx) => (
                    <React.Fragment key={item}>
                      <span className="px-2.5 py-1 rounded-md bg-[#28D6BF]/20 border border-[#28D6BF]/40 text-[#171717] flex items-center gap-1.5">
                        <span>{item}</span>
                        <button
                          onClick={() => toggleItem(item)}
                          className="text-neutral-400 hover:text-black cursor-pointer text-xs leading-none"
                          title="Quitar"
                        >
                          ✕
                        </button>
                      </span>
                      {idx < selectedItems.length - 1 && (
                        <span className="text-neutral-400 font-bold">+</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-500 italic">
                  Ningún servicio seleccionado aún. Haz clic en las opciones superiores para armar tu pack a medida o selecciona una plantilla rápida.
                </p>
              )}
            </div>

            {/* Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-xs text-neutral-600">
                Una sola marca. Un único taller. Presupuesto sin sorpresas y coordinación integral.
              </p>

              <button
                onClick={handleRequestQuote}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#171717] hover:bg-black text-[#28D6BF] font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5 shrink-0"
              >
                <MessageCircle className="w-4 h-4 fill-[#28D6BF]" />
                <span>
                  {selectedItems.length > 0
                    ? 'Cotizar esta Fórmula a la Carta'
                    : 'Solicitar Asesoría a la Carta'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
