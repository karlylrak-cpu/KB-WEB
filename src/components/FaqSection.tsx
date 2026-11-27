import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  HelpCircle, 
  Sparkles, 
  Search, 
  MessageCircle, 
  ArrowUpRight,
  Globe,
  Code,
  TrendingUp,
  Printer,
  GraduationCap,
  Layers,
  ChevronDown
} from 'lucide-react';
import { FAQS, FaqItem } from '../data/agencyData.ts';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'Todas las preguntas', icon: Layers },
    { id: 'general', label: 'Ecosistema & Cotizaciones', icon: Sparkles },
    { id: 'web', label: 'Web & Ecommerce', icon: Globe },
    { id: 'software', label: 'Software', icon: Code },
    { id: 'personalizados', label: 'Personalizados & Taller', icon: Printer },
  ];

  const filteredFaqs = useMemo(() => {
    return FAQS.filter((faq) => {
      const matchesCategory = 
        selectedCategory === 'all' || faq.category === selectedCategory;
      const matchesSearch = 
        searchQuery.trim() === '' ||
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (faq.tag && faq.tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 bg-[#F7F4EE] border-b border-[#E9EAEC] relative overflow-hidden">
      
      {/* Background Subtle Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-[#28D6BF]/8 rounded-full blur-3xl" />
        <div className="absolute bottom-10 -left-20 w-80 h-80 bg-[#B9DF16]/5 rounded-full blur-2xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E9EAEC] shadow-2xs text-xs font-bold text-[#171717] mb-5 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#28D6BF]" />
            <span>Preguntas Frecuentes</span>
            <span aria-hidden="true" className="text-neutral-300">·</span>
            <span className="text-neutral-600 font-medium">Transparencia Total</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#171717] mb-4 [text-wrap:balance]">
            Respuestas claras para tomar decisiones inteligentes.
          </h2>

          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-xl mx-auto">
            Resolvemos de forma directa las inquietudes habituales sobre nuestras 6 áreas, presupuestos, taller propio y tiempos de entrega.
          </p>
        </div>

        {/* Search Bar & Category Filter Strip */}
        <div className="mb-10 space-y-4">
          <div className="relative max-w-md mx-auto">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por palabra clave (ej. a la carta, software, taller)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-[#E9EAEC] text-xs sm:text-sm text-[#171717] placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#28D6BF]/30 focus:border-[#28D6BF] transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400 hover:text-black"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center justify-center flex-wrap gap-2 pt-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setOpenIndex(0);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
                    isSelected
                      ? 'bg-[#171717] text-white border-[#171717] shadow-sm'
                      : 'bg-white text-neutral-700 border-[#E9EAEC] hover:bg-neutral-50 hover:text-[#171717]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#28D6BF]' : 'text-neutral-400'}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQ Accordion Cards */}
        {filteredFaqs.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-[#E9EAEC] max-w-lg mx-auto">
            <HelpCircle className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-neutral-800 mb-1">
              No encontramos preguntas con esa búsqueda
            </h3>
            <p className="text-xs text-neutral-500 mb-4">
              Intenta con otra palabra clave o pregúntanos directamente por WhatsApp.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="text-xs font-bold text-[#171717] bg-[#28D6BF] px-4 py-2 rounded-xl hover:bg-[#20BEA8]"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const padNumber = String(index + 1).padStart(2, '0');

              return (
                <div
                  key={`${faq.question}-${index}`}
                  className={`rounded-2xl transition-all duration-300 border overflow-hidden ${
                    isOpen
                      ? 'bg-white border-[#28D6BF] shadow-md ring-1 ring-[#28D6BF]/30'
                      : 'bg-white border-[#E9EAEC] hover:border-neutral-300 hover:shadow-2xs'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 text-left cursor-pointer group focus:outline-none"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1">
                      <span className={`font-mono text-xs font-bold px-2 py-1 rounded-md transition-colors shrink-0 ${
                        isOpen 
                          ? 'bg-[#28D6BF]/20 text-[#171717]' 
                          : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200'
                      }`}>
                        {padNumber}
                      </span>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {faq.tag && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#171717] bg-[#F7F4EE] px-2 py-0.5 rounded-full border border-[#E9EAEC]">
                              {faq.tag}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-[#171717] leading-snug">
                          {faq.question}
                        </h3>
                      </div>
                    </div>

                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? 'bg-[#171717] text-[#28D6BF] rotate-180' : 'bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200'
                    }`}>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-6 sm:px-6 pt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 animate-fadeIn">
                      <p className="pt-2">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};
