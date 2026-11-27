import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Sparkles, Clock, CheckCheck, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

interface WhatsAppFloatingButtonProps {
  customMessage?: string;
  onClearCustomMessage?: () => void;
}

const ROUTE_DEFAULT_MESSAGES: Record<string, string> = {
  '/catalogo': '¡Hola KB Taller Creativo! Estoy viendo el catálogo interactivo de Personalizados y quisiera consultar sobre un producto.',
  '/navidad': '¡Hola KB Taller Creativo! Me interesa la colección KB Christmas Edition 2026 para regalos personalizados.',
  '/emprender-espana': '¡Hola KB Taller Creativo! Quiero información sobre los packs mayoristas para emprender con KB en España.',
  '/emprender-venezuela': '¡Hola KB Taller Creativo! Quiero información sobre las tarifas mayoristas especiales para emprender con KB en Venezuela.',
  '/portafolio-creativo': '¡Hola KB Taller Creativo! Vi su KB Creative Gallery y me gustaría solicitar una propuesta de identidad visual.',
  '/portafolio-web': '¡Hola KB Taller Creativo! Vi su KB Web Showroom y quiero consultar sobre el desarrollo de una página web.',
  '/portafolio-tecnologico': '¡Hola KB Taller Creativo! Vi KB Tech Lab y me gustaría consultar por una plataforma, CRM o automatización.',
  '/guias-interactivas': '¡Hola KB Taller Creativo! Tengo una consulta sobre las guías interactivas de KB Learning Library.',
  '/soporte': '¡Hola KB Taller Creativo! Necesito solicitar asistencia técnica o consultar sobre los planes de KB Soporte.',
};

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  customMessage,
  onClearCustomMessage,
}) => {
  const { currentPath, siteSettings, buildWhatsAppUrl } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [showGreetingBubble, setShowGreetingBubble] = useState(true);
  const [message, setMessage] = useState(
    ROUTE_DEFAULT_MESSAGES[currentPath] ||
      '¡Hola KB Taller Creativo! Quisiera más información sobre sus servicios.'
  );
  const popoverRef = useRef<HTMLDivElement>(null);

  // Sync contextual default message when navigating between areas (if no custom override active)
  useEffect(() => {
    if (!customMessage) {
      setMessage(
        ROUTE_DEFAULT_MESSAGES[currentPath] ||
          '¡Hola KB Taller Creativo! Quisiera más información sobre sus servicios.'
      );
    }
  }, [currentPath, customMessage]);

  const quickPrompts = [
    {
      label: 'Personalizados — Consulta de producto',
      text: '¡Hola KB Taller Creativo! Quisiera consultar precios y personalización de artículos del catálogo KB Personalizados.',
    },
    {
      label: 'Emprender — Solicitud mayorista',
      text: '¡Hola KB Taller Creativo! Me interesa emprender con KB y conocer los packs mayoristas (KB Start, KB Growth o KB Pro).',
    },
    {
      label: 'Desarrollo Web — Consulta de proyecto',
      text: '¡Hola KB Taller Creativo! Quisiera cotizar el desarrollo de una página web o tienda online a medida.',
    },
    {
      label: 'Identidad Visual — Solicitud de diseño',
      text: '¡Hola KB Taller Creativo! Me gustaría solicitar una propuesta de identidad visual y diseño gráfico para mi marca.',
    },
    {
      label: 'Formación — Consulta sobre guías',
      text: '¡Hola KB Taller Creativo! Quisiera información sobre sus talleres y guías interactivas de KB Learning Library.',
    },
    {
      label: 'Soporte Técnico — Solicitar asistencia',
      text: '¡Hola KB Taller Creativo! Necesito asistencia técnica remota, diagnóstico o información sobre planes de KB Soporte.',
    },
  ];

  // If a custom message arrives (e.g. clicking a product, project, or service), update and auto-open
  useEffect(() => {
    if (customMessage) {
      setMessage(customMessage);
      setIsOpen(true);
      setShowGreetingBubble(false);
    }
  }, [customMessage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowGreetingBubble(false);
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const targetWhatsAppUrl = buildWhatsAppUrl(message);

  const handleClose = () => {
    setIsOpen(false);
    if (onClearCustomMessage) {
      onClearCustomMessage();
    }
  };

  return (
    <div ref={popoverRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Greeting Bubble */}
      {!isOpen && showGreetingBubble && (
        <div className="mb-3 mr-1 bg-white border border-neutral-200/90 shadow-xl rounded-2xl p-3.5 max-w-[270px] animate-fadeIn transition-all duration-300 relative group">
          <button
            type="button"
            onClick={() => setShowGreetingBubble(false)}
            className="absolute top-2 right-2 text-neutral-400 hover:text-neutral-700 p-1 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Cerrar notificación"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#25D366]/15 border border-[#25D366]/30 flex items-center justify-center shrink-0 text-[#25D366]">
              <MessageCircle className="w-4 h-4 fill-[#25D366]/20" />
            </div>
            <div className="pr-4">
              <span className="text-[11px] font-bold text-neutral-900 block mb-0.5">
                KB Taller Creativo
              </span>
              <p className="text-xs text-neutral-600 leading-snug">
                ¿Tienes alguna consulta? Escríbenos directamente a WhatsApp.
              </p>
            </div>
          </div>

          <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-white border-b border-r border-neutral-200/90 transform rotate-45" />
        </div>
      )}

      {/* Expanded Interactive WhatsApp Drawer */}
      {isOpen && (
        <div
          className="mb-4 bg-white border border-neutral-200/90 rounded-3xl shadow-2xl w-[92vw] sm:w-[380px] overflow-hidden flex flex-col transition-all duration-300 animate-fadeIn"
          style={{ maxHeight: '82vh' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#075E54] via-[#128C7E] to-[#25D366] p-4 text-white relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white font-extrabold text-sm">
                  KB
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-white">
                    KB Taller Creativo · Oficial
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-white/95">
                    <span className="font-semibold text-emerald-100">
                      {siteSettings.whatsappPhoneFormatted}
                    </span>
                    <span className="text-white/60">·</span>
                    <Clock className="w-3 h-3 text-emerald-200" />
                    <span>Atención directa</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-8 h-8 rounded-full bg-black/15 hover:bg-black/30 flex items-center justify-center text-white/90 hover:text-white transition-colors cursor-pointer"
                aria-label="Cerrar ventana de WhatsApp"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 bg-[#ECE5DD]/40 flex-1 overflow-y-auto space-y-3.5 text-xs">
            <div className="bg-white rounded-2xl rounded-tl-xs p-3 shadow-sm border border-neutral-200/60 max-w-[92%] text-neutral-800 leading-relaxed">
              <p className="font-semibold text-neutral-900 mb-1 text-xs">
                ¡Hola! Bienvenido a KB Taller Creativo
              </p>
              <p className="text-neutral-600 text-[11px]">
                Escríbenos directamente al <strong>{siteSettings.whatsappPhoneFormatted}</strong> o elige el área de tu consulta:
              </p>
              <div className="mt-2 flex items-center justify-end gap-1 text-[9px] text-neutral-400">
                <span>Canal Oficial KB</span>
                <CheckCheck className="w-3 h-3 text-[#128C7E]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block px-1">
                Mensajes contextuales:
              </span>
              <div className="flex flex-col gap-1.5">
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMessage(p.text)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-neutral-200/80 hover:border-[#25D366]/60 text-[11px] font-medium text-neutral-700 hover:text-[#075E54] transition-all flex items-center justify-between group shadow-2xs cursor-pointer"
                  >
                    <span>{p.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-[#25D366] transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-1">
              <label
                htmlFor="whatsapp-draft"
                className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block mb-1 px-1"
              >
                Tu mensaje a enviar:
              </label>
              <textarea
                id="whatsapp-draft"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escribe tu mensaje para WhatsApp..."
                className="w-full p-2.5 rounded-xl bg-white border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:border-transparent resize-none shadow-inner"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 bg-white border-t border-neutral-100 flex items-center justify-between gap-2">
            <div className="text-[10px] text-neutral-400 flex items-center gap-1 pl-1">
              <Sparkles className="w-3 h-3 text-[#25D366]" />
              <span>Enlace directo wa.me</span>
            </div>

            <a
              href={targetWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#1EBE5D] hover:to-[#0E7A6E] text-white font-bold text-xs shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer group"
            >
              <span>Abrir WhatsApp</span>
              <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <div className="relative group">
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            setShowGreetingBubble(false);
          }}
          className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 transform group-hover:scale-105 cursor-pointer ${
            isOpen
              ? 'bg-neutral-900 hover:bg-black'
              : 'bg-gradient-to-tr from-[#128C7E] via-[#25D366] to-[#25D366] hover:brightness-105'
          }`}
          aria-label={isOpen ? 'Cerrar chat de WhatsApp' : 'Abrir chat de WhatsApp'}
          title="Contactar por WhatsApp"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <svg
              className="w-7 h-7 fill-current drop-shadow-xs"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.507 14.307l-.009.075c-2.399-1.2-2.823-1.077-3.235-.494-.282.404-.75 1.01-1.002 1.054-.319.056-.706-.11-1.391-.494-1.36-.763-2.316-2.072-2.894-3.08-.22-.387-.042-.628.163-.895.163-.213.352-.455.528-.683.176-.228.235-.387.352-.647.118-.26.059-.487-.03-.676-.089-.19-.794-1.916-1.089-2.628-.287-.695-.581-.599-.794-.611l-.676-.012c-.235 0-.617.088-.941.44-.323.353-1.234 1.206-1.234 2.94 0 1.735 1.264 3.411 1.44 3.646.177.235 2.477 3.782 6.002 5.303 2.923 1.262 3.518 1.011 4.149.952.631-.059 2.03-1.042 2.316-1.789.286-.748.286-1.389.201-1.523-.085-.133-.314-.213-.676-.395l-.234-.085zM12 2C6.477 2 2 6.477 2 12c0 1.892.524 3.662 1.433 5.178L2 22l4.981-1.402C8.423 21.492 10.155 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2c-1.636 0-3.155-.477-4.436-1.3l-.318-.206-3.292.926.927-3.212-.206-.328C3.847 14.801 3.8 13.42 3.8 12c0-4.521 3.679-8.2 8.2-8.2 4.521 0 8.2 3.679 8.2 8.2 0 4.521-3.679 8.2-8.2 8.2z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};
