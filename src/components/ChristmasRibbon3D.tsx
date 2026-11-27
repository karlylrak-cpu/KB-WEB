import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Gift, Sparkles, Rocket, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

interface ChristmasRibbon3DProps {
  onExploreGifts: () => void;
  onPersonalizeGift: () => void;
  onStartBusiness: () => void;
}

export const ChristmasRibbon3D: React.FC<ChristmasRibbon3DProps> = ({
  onExploreGifts,
  onPersonalizeGift,
  onStartBusiness,
}) => {
  const { siteSettings } = useApp();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  if (!siteSettings.christmasEnabled) return null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 4.5).toFixed(2)),
      ry: Number((x * 5.5).toFixed(2)),
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="kb-perspective-1200 mb-5"
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative rounded-2xl overflow-hidden border border-[#D4AF6A]/45 bg-gradient-to-r from-[#171717] via-[#1C2424] to-[#171717] text-[#F7F4EE] shadow-lg min-h-[104px] lg:max-h-[144px] flex items-center"
      >
        {/* Subtle Metallic Champagne & Turquesa Depth Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 w-56 h-56 rounded-full bg-[#28D6BF]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-1/4 w-48 h-32 rounded-full bg-[#D4AF6A]/18 blur-2xl"
        />

        {/* Compact Floating 3D Ribbon Fold */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
        >
          <defs>
            <linearGradient id="kbRibbonCompact" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#28D6BF" stopOpacity="0.15" />
              <stop offset="48%" stopColor="#D4AF6A" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#28D6BF" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          <path
            d="M0,98 C280,38 540,130 880,55 C1030,22 1130,42 1200,32 L1200,66 C1110,78 1020,58 870,94 C530,165 270,74 0,128 Z"
            fill="url(#kbRibbonCompact)"
          />
        </svg>

        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D4AF6A]/75 to-transparent"
        />

        <div className="relative z-10 w-full px-5 py-3.5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#E7CFA0] mb-0.5">
              <Sparkles className="w-3.5 h-3.5 text-[#28D6BF] shrink-0" />
              <span>KB Christmas Edition 2026</span>
              <span aria-hidden="true" className="text-neutral-500">·</span>
              <span className="text-[#28D6BF]">Edición Temporal</span>
            </div>
            <h2 className="font-display-kb text-lg sm:text-xl lg:text-2xl font-extrabold tracking-tight text-[#F7F4EE] leading-snug">
              {siteSettings.christmasHeadline || 'Esta Navidad, regala identidad.'}
            </h2>
            <p className="text-xs text-[#F7F4EE]/80 truncate">
              {siteSettings.christmasSubheadline ||
                '«Detalles únicos que convierten tus ideas en recuerdos».'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExploreGifts}
              className="px-3.5 py-2 rounded-xl bg-[#28D6BF] hover:bg-[#20BEA8] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Comprar regalos</span>
            </button>

            <button
              type="button"
              onClick={onPersonalizeGift}
              className="px-3.5 py-2 rounded-xl bg-[#F7F4EE] hover:bg-white text-[#171717] text-xs font-bold cursor-pointer whitespace-nowrap border border-[#D4AF6A]/40"
            >
              Personalizar
            </button>

            <button
              type="button"
              onClick={onStartBusiness}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-[#F7F4EE] border border-[#D4AF6A]/45 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Rocket className="w-3.5 h-3.5 text-[#E7CFA0]" />
              <span>Emprender</span>
              <ArrowRight className="w-3 h-3 text-[#28D6BF]" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
