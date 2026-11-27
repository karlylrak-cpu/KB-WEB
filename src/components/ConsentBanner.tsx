import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { getAnalyticsConsent, setAnalyticsConsent, injectGa4Script } from '../utils/analytics.ts';
import { useApp } from '../context/AppContext.tsx';

export const ConsentBanner: React.FC = () => {
  const { siteSettings } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const choice = getAnalyticsConsent();
    if (choice === 'accepted' && siteSettings.ga4Id) {
      injectGa4Script(siteSettings.ga4Id);
      setVisible(false);
    } else if (choice === 'unset') {
      const timer = setTimeout(() => setVisible(true), 2200);
      return () => clearTimeout(timer);
    }
  }, [siteSettings.ga4Id]);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Gestión de preferencias de analítica"
      className="fixed bottom-4 left-4 z-40 max-w-sm bg-[#171717] text-white rounded-2xl border border-white/15 shadow-2xl p-4 text-xs"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 font-bold text-[#28D6BF]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Privacidad &amp; Medición KB</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setAnalyticsConsent('declined');
            setVisible(false);
          }}
          className="text-neutral-400 hover:text-white cursor-pointer"
          aria-label="Rechazar cookies analíticas"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="text-[11px] text-neutral-300 leading-relaxed mb-3">
        Usamos medición agregada solo si la autorizas para conocer qué áreas y productos resultan más útiles. Sin seguimiento invasivo.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAnalyticsConsent('accepted', siteSettings.ga4Id);
            setVisible(false);
          }}
          className="flex-1 py-1.5 px-3 rounded-lg bg-[#28D6BF] text-[#171717] font-bold hover:bg-white transition-colors cursor-pointer"
        >
          Aceptar medición
        </button>
        <button
          type="button"
          onClick={() => {
            setAnalyticsConsent('declined');
            setVisible(false);
          }}
          className="py-1.5 px-3 rounded-lg bg-white/10 text-neutral-200 font-semibold hover:bg-white/20 transition-colors cursor-pointer"
        >
          Solo esenciales
        </button>
      </div>
    </div>
  );
};
