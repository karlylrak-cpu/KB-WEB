import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { trackKbEvent } from '../utils/analytics.ts';

export const InteractiveZoomViewer: React.FC = () => {
  const { zoomState, closeZoom } = useApp();
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartScale = useRef<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (zoomState) {
      setIndex(zoomState.startIndex || 0);
      setScale(1);
      setFullscreen(false);
      trackKbEvent('zoom_image', {
        title: zoomState.items[zoomState.startIndex || 0]?.title || 'media',
      });
    }
  }, [zoomState]);

  useEffect(() => {
    if (!zoomState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeZoom();
      if (e.key === 'ArrowRight') {
        setScale(1);
        setIndex((i) => (i + 1) % zoomState.items.length);
      }
      if (e.key === 'ArrowLeft') {
        setScale(1);
        setIndex((i) => (i - 1 + zoomState.items.length) % zoomState.items.length);
      }
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(2.6, Number((s + 0.25).toFixed(2))));
      if (e.key === '-') setScale((s) => Math.max(1, Number((s - 0.25).toFixed(2))));
      if (e.key === '0') setScale(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomState, closeZoom]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist.current = Math.hypot(dx, dy);
      pinchStartScale.current = scale;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDist.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const next = pinchStartScale.current * (dist / pinchStartDist.current);
      setScale(Math.max(1, Math.min(2.6, Number(next.toFixed(2)))));
    }
  };

  const handleTouchEnd = () => {
    pinchStartDist.current = null;
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      setFullscreen((f) => !f);
    }
  };

  const activeItem = zoomState?.items[index];

  return (
    <AnimatePresence>
      {zoomState && activeItem && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeZoom}
          role="dialog"
          aria-modal="true"
          aria-label={`Ampliación de ${activeItem.title}`}
          className="fixed inset-0 z-[70] bg-black/88 backdrop-blur-md flex flex-col justify-between p-3 sm:p-5"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-3 text-white max-w-6xl w-full mx-auto bg-[#171717]/90 border border-white/10 rounded-2xl px-4 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold truncate">{activeItem.title}</p>
              <p className="text-[11px] text-neutral-400 truncate">
                {activeItem.subtitle || 'Vista ampliada interactiva'}
                {zoomState.items.length > 1 ? ` · ${index + 1} / ${zoomState.items.length}` : ''}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(1, Number((s - 0.25).toFixed(2))))}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Alejar"
                title="Alejar (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono w-11 text-center tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(2.6, Number((s + 0.25).toFixed(2))))}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Acercar"
                title="Acercar (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale(1)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Restablecer tamaño"
                title="Restablecer tamaño (0)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Pantalla completa"
                title="Pantalla completa"
              >
                {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={closeZoom}
                className="p-2 rounded-lg bg-[#28D6BF] text-[#171717] hover:bg-white font-bold cursor-pointer ml-1"
                aria-label="Cerrar ampliación"
                title="Cerrar (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Zoom Stage */}
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="relative flex-1 flex items-center justify-center overflow-auto my-3 select-none"
          >
            {zoomState.items.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setScale(1);
                  setIndex((i) => (i - 1 + zoomState.items.length) % zoomState.items.length);
                }}
                className="absolute left-2 sm:left-6 z-20 p-2.5 rounded-full bg-black/70 text-white border border-white/15 hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
                aria-label="Imagen anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.img
              key={activeItem.src}
              src={activeItem.src}
              alt={activeItem.title}
              referrerPolicy="no-referrer"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setScale((s) => (s > 1 ? 1 : 1.75))}
              className="max-h-[74vh] max-w-[90vw] object-contain rounded-xl shadow-2xl cursor-zoom-in"
              style={{ cursor: scale > 1 ? 'zoom-out' : 'zoom-in' }}
            />

            {zoomState.items.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setScale(1);
                  setIndex((i) => (i + 1) % zoomState.items.length);
                }}
                className="absolute right-2 sm:right-6 z-20 p-2.5 rounded-full bg-black/70 text-white border border-white/15 hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
                aria-label="Imagen siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Thumbnail Strip */}
          {zoomState.items.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-4xl mx-auto"
            >
              {zoomState.items.map((it, idx) => (
                <button
                  key={`${it.src}-${idx}`}
                  type="button"
                  onClick={() => {
                    setScale(1);
                    setIndex(idx);
                  }}
                  className={`w-14 h-11 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                    idx === index ? 'border-[#28D6BF] scale-105' : 'border-white/20 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={it.src}
                    alt={it.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
