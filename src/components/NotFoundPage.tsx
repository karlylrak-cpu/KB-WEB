import React from 'react';
import { ArrowLeft, Compass, ShoppingBag, Globe, BookOpen, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export const NotFoundPage: React.FC = () => {
  const { navigate, currentPath } = useApp();

  return (
    <div className="pt-28 pb-20 min-h-[75vh] bg-[#F7F4EE] text-[#171717] flex items-center justify-center px-4">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-black/10 p-7 sm:p-9 text-center shadow-sm space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-[#171717] text-[#28D6BF] flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" />
        </div>
        <div>
          <p className="font-mono text-xs font-bold text-[#28D6BF]">Error 404</p>
          <h1 className="font-display-kb text-2xl sm:text-3xl font-extrabold mt-1">
            Esta ruta no existe en el taller
          </h1>
          <p className="text-xs text-neutral-500 mt-2">
            No encontramos <code className="font-mono">{currentPath}</code>. Puedes continuar explorando nuestras áreas oficiales:
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => navigate('/catalogo')}
            className="p-2.5 rounded-xl bg-[#F7F4EE] hover:bg-[#28D6BF]/20 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#28D6BF]" /> Catálogo
          </button>
          <button
            type="button"
            onClick={() => navigate('/portafolio-web')}
            className="p-2.5 rounded-xl bg-[#F7F4EE] hover:bg-[#F4C430]/20 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#F4C430]" /> Portafolio Web
          </button>
          <button
            type="button"
            onClick={() => navigate('/guias-interactivas')}
            className="p-2.5 rounded-xl bg-[#F7F4EE] hover:bg-[#8064C4]/20 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#8064C4]" /> Guías
          </button>
          <button
            type="button"
            onClick={() => navigate('/soporte')}
            className="p-2.5 rounded-xl bg-[#F7F4EE] hover:bg-[#59636F]/20 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5 text-[#59636F]" /> Soporte
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a la página principal
        </button>
      </div>
    </div>
  );
};
