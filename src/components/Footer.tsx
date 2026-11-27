import React from 'react';
import {
  Linkedin,
  Instagram,
  Github,
  MessageCircle,
  ArrowUp,
  Code2,
} from 'lucide-react';
import { Logo } from './Logo.tsx';
import { KB_TEAM_MEMBERS } from '../data/agencyData.ts';
import { useApp } from '../context/AppContext.tsx';

export const Footer: React.FC = () => {
  const { navigate, siteSettings, buildWhatsAppUrl } = useApp();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#F7F4EE] p-3 sm:p-6 lg:p-8">
      {/* Dark Card Container in Negro Carbón #171717 */}
      <div className="max-w-7xl mx-auto bg-[#171717] rounded-3xl border border-neutral-800 p-8 sm:p-11 lg:p-12 shadow-2xl relative overflow-hidden text-white">
        {/* Subtle Turquesa KB Rim Glow */}
        <div
          className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-[#28D6BF]/50 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* 4-Column Main Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8 items-start">
          {/* Column 1: Brand & Official Copy (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center">
              <Logo size={36} showWordmark={true} variant="light" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#28D6BF]">
                <span>Damos identidad a tus ideas.</span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed max-w-sm">
                Tecnología, diseño, comunicación y creaciones personalizadas en un mismo taller. Creamos, resolvemos y te enseñamos.
              </p>
            </div>

            <div className="text-xs text-neutral-400 pt-1 font-mono">
              España · Venezuela · Servicio Remoto Global
            </div>
          </div>

          {/* Column 2: Navegación (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold text-white tracking-wider">Navegación</h3>

            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/', { hash: 'inicio' })}
                  className="hover:text-[#28D6BF] transition-colors cursor-pointer"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/catalogo')}
                  className="hover:text-[#28D6BF] transition-colors cursor-pointer"
                >
                  Catálogo Personalizados
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/emprender-espana')}
                  className="hover:text-[#28D6BF] transition-colors font-semibold text-[#28D6BF] cursor-pointer"
                >
                  Emprender con KB
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/guias-interactivas')}
                  className="hover:text-[#28D6BF] transition-colors cursor-pointer"
                >
                  Guías Interactivas
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/soporte')}
                  className="hover:text-[#28D6BF] transition-colors cursor-pointer"
                >
                  KB Soporte Técnico
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Las 6 Áreas Oficiales & Portafolios (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-white tracking-wider">Áreas & Portafolios</h3>

            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/portafolio-web')}
                  className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#F4C430] shrink-0" />
                  <span>KB Web Showroom</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/portafolio-tecnologico')}
                  className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#B9DF16] shrink-0" />
                  <span>KB Tech Lab (Software)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/portafolio-creativo')}
                  className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#D74778] shrink-0" />
                  <span>KB Creative Gallery</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/soporte')}
                  className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#59636F] shrink-0" />
                  <span>KB Soporte Técnico</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/catalogo')}
                  className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#28D6BF] shrink-0" />
                  <span>KB Personalizados</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/guias-interactivas')}
                  className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#8064C4] shrink-0" />
                  <span>KB Learning Library</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contacto WhatsApp & Canales (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold text-white tracking-wider">Contacto Directo</h3>

            <div className="space-y-2.5 text-xs text-neutral-300">
              <a
                href={buildWhatsAppUrl('¡Hola KB Taller Creativo! Me gustaría hacer una consulta.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#28D6BF] text-[#171717] font-bold hover:bg-[#20BEA8] transition-all shadow-xs"
              >
                <MessageCircle className="w-4 h-4 fill-[#171717]" />
                <span>WhatsApp: {siteSettings.whatsappPhoneFormatted}</span>
              </a>

              <a
                href="mailto:hola@kbtallercreativo.com"
                className="hover:text-[#28D6BF] transition-colors block text-neutral-400"
              >
                hola@kbtallercreativo.com
              </a>

              <p className="text-[11px] text-neutral-500 leading-snug">
                Atención directa para proyectos web, software, catálogo personalizado y soporte técnico.
              </p>
            </div>

            {/* Social Icons row */}
            <div className="pt-1 flex items-center gap-2">
              <a
                href={siteSettings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-[#28D6BF] hover:border-[#28D6BF] transition-all"
                aria-label="Instagram KB Taller Creativo"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href={siteSettings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-[#28D6BF] hover:border-[#28D6BF] transition-all"
                aria-label="LinkedIn KB Taller Creativo"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>
              <a
                href={siteSettings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-[#28D6BF] hover:border-[#28D6BF] transition-all"
                aria-label="GitHub KB Taller Creativo"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Compact & Refined KB Core Team Section (Web Development & Creative Direction) */}
        <div className="mt-10 pt-8 border-t border-neutral-800/90">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Code2 className="w-4 h-4 text-[#28D6BF]" />
              <span>Equipo de Desarrollo Web & Dirección — KB Taller Creativo</span>
            </div>
            <span className="text-[11px] text-neutral-500">
              Ingeniería Full Stack · Diseño Creativo · Automatización · E-Commerce
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {KB_TEAM_MEMBERS.map((member) => (
              <div
                key={member.id}
                className="p-4 rounded-2xl bg-neutral-900/75 border border-neutral-800 hover:border-neutral-700 transition-colors flex items-start gap-3.5"
              >
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover shrink-0 border border-neutral-700"
                  />
                ) : (
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 font-mono"
                    style={{
                      backgroundColor: `${member.accentHex}20`,
                      color: member.accentHex,
                      border: `1px solid ${member.accentHex}40`,
                    }}
                    aria-hidden="true"
                  >
                    {member.initials}
                  </div>
                )}

                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white leading-snug">{member.name}</h4>
                  <p
                    className="text-[11px] font-semibold mt-0.5 leading-snug"
                    style={{ color: member.accentHex }}
                  >
                    {member.roleTitle}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1.5 leading-relaxed">
                    {member.specialty}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar: Copyright, Legal & Back-to-top */}
        <div className="pt-8 mt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <div className="flex flex-wrap items-center gap-3 text-center sm:text-left">
            <span>© 2026 KB Taller Creativo · Damos identidad a tus ideas.</span>
            <span aria-hidden="true" className="text-neutral-700">·</span>
            <span className="text-neutral-500">www.kbtallercreativo.com</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group px-4 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-800 shadow-sm flex items-center gap-2 transition-all duration-200 cursor-pointer text-xs font-semibold shrink-0"
          >
            <span>Volver arriba</span>
            <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform text-[#28D6BF]" />
          </button>
        </div>
      </div>
    </footer>
  );
};
