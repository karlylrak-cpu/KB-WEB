import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Palette,
  ZoomIn,
  ArrowLeft,
  SlidersHorizontal,
  MessageCircle,
  Star,
  CheckCircle2,
  Globe,
  Instagram,
  Sparkles,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import brandingImg from '../assets/images/case_study_branding_1791738090225.jpg';
import workspaceImg from '../assets/images/hero_agency_workspace_1791738071569.jpg';
import sublimationImg from '../assets/images/case_study_sublimation_1791739628959.jpg';

export interface CreativeProject {
  id: string;
  code: string;
  slug: string;
  title: string;
  clientName: string;
  projectType: string;
  description: string;
  businessSolution?: string;
  imageUrl: string;
  beforeImageUrl?: string;
  galleryImages: Array<{ src: string; caption: string }>;
  palette: string[];
  typographyNote: string;
  features: string[];
  relatedWebUrl?: string;
  relatedWebLabel?: string;
  instagramUrl?: string;
}

const VERIFIED_CREATIVE_PROJECTS: CreativeProject[] = [
  {
    id: 'kb-idv-001',
    code: 'KB-IDV-001',
    slug: 'hs-abogados-asociados',
    title: 'HS Abogados Asociados',
    clientName: 'HS Abogados Asociados',
    projectType: 'Identidad Visual Corporativa & Manual de Marca',
    description:
      'Desarrollo de sistema de identidad visual institucional para firma jurídica, concebido para proyectar solvencia, sobriedad editorial y coherencia total entre papelería corporativa, firmas digitales y su sitio web oficial.',
    businessSolution:
      'Vincula la identidad gráfica con la experiencia web (KB-WEB-001) asegurando una presencia coherente en cada punto de contacto con el cliente.',
    imageUrl: workspaceImg,
    beforeImageUrl: brandingImg,
    galleryImages: [
      { src: workspaceImg, caption: 'Dirección de marca y presencia institucional — KB-IDV-001' },
      { src: brandingImg, caption: 'Aplicaciones gráficas y sistema editorial' },
    ],
    palette: ['#102238', '#1F3A5F', '#C8A96B', '#F5F3EE', '#171717'],
    typographyNote: 'Jerarquía editorial sobria + sans-serif corporativa de alta legibilidad',
    features: [
      'Sistema de identidad visual y usos de logotipo',
      'Paleta cromática institucional y reglas tipográficas',
      'Aplicaciones digitales y vinculación directa con KB-WEB-001',
      'Preparado para incorporar el manual PDF y piezas aprobadas desde KB Control Center',
    ],
    relatedWebUrl: 'https://www.hsabogadosasociados.com/',
    relatedWebLabel: 'Visitar hsabogadosasociados.com (KB-WEB-001)',
  },
  {
    id: 'kb-idv-oficial',
    code: 'KB-IDV-002',
    slug: 'kb-taller-creativo',
    title: 'KB Taller Creativo — Arquitectura 6 Áreas',
    clientName: 'KB Taller Creativo (Proyecto Propio)',
    projectType: 'Sistema de Marca & Código Cromático Modular',
    description:
      'Identidad modular de KB Taller Creativo capaz de unificar Web, Software, Marketing, Soporte Técnico, Personalizados y Formación bajo un mismo lenguaje editorial y cromático.',
    businessSolution:
      'Permite escalar líneas digitales y productos físicos grabados en taller propio sin fragmentar el reconocimiento de marca.',
    imageUrl: brandingImg,
    beforeImageUrl: sublimationImg,
    galleryImages: [
      { src: brandingImg, caption: 'Sistema visual KB Taller Creativo' },
      { src: sublimationImg, caption: 'Aplicación en taller y productos físicos personalizados' },
    ],
    palette: ['#171717', '#F7F4EE', '#28D6BF', '#D74778', '#F4C430', '#B9DF16', '#8064C4'],
    typographyNote: 'DH Milate (títulos de marca) + Poppins (cuerpo e interfaz)',
    features: [
      'Código cromático por cada una de las 6 áreas oficiales',
      'Aplicación coherente en web, guías digitales y empaques',
      'Fotografía limpia y dirección de producto real',
    ],
    relatedWebUrl: 'https://www.kbtallercreativo.com/',
    relatedWebLabel: 'Explorar kbtallercreativo.com',
  },
];

export const CreativeGalleryPage: React.FC = () => {
  const { navigate, buildWhatsAppUrl, openZoom, siteSettings } = useApp();
  const [cmsEntries, setCmsEntries] = useState<CreativeProject[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [comparePosition, setComparePosition] = useState(50);
  const [activeSwatch, setActiveSwatch] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'portfolio_entries'), where('status', '==', 'published'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: CreativeProject[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.area === 'creative') {
            const img = String(d.imageUrl || brandingImg);
            items.push({
              id: docSnap.id,
              code: String(d.slug || docSnap.id).toUpperCase(),
              slug: String(d.slug || docSnap.id),
              title: String(d.title || ''),
              clientName: String(d.clientName || 'Proyecto KB'),
              projectType: String(d.projectType || 'Identidad Visual'),
              description: String(d.description || ''),
              businessSolution: typeof d.businessSolution === 'string' ? d.businessSolution : undefined,
              imageUrl: img,
              beforeImageUrl: typeof d.beforeImageUrl === 'string' ? d.beforeImageUrl : undefined,
              galleryImages: [{ src: img, caption: String(d.title || '') }],
              palette:
                Array.isArray(d.palette) && d.palette.length > 0
                  ? d.palette.map(String)
                  : ['#171717', '#28D6BF', '#D74778'],
              typographyNote: 'Sistema tipográfico personalizado',
              features: Array.isArray(d.features) ? d.features.map(String) : [],
              relatedWebUrl: typeof d.liveUrl === 'string' ? d.liveUrl : undefined,
              instagramUrl: typeof d.instagramUrl === 'string' ? d.instagramUrl : undefined,
            });
          }
        });
        setCmsEntries(items);
      },
      () => setCmsEntries([])
    );
    return () => unsub();
  }, []);

  const allProjects = [...VERIFIED_CREATIVE_PROJECTS, ...cmsEntries];
  const current = allProjects[activeIndex] || allProjects[0];
  const accentColor = activeSwatch || current.palette[2] || '#D74778';

  const handleSelectProject = (idx: number) => {
    setActiveIndex(idx);
    setActiveSwatch(null);
    setComparePosition(50);
  };

  return (
    <div className="pt-20 pb-16 min-h-screen bg-[#F7F4EE] text-[#171717]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 mb-5 border-b border-black/8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-[#171717] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Inicio
            </button>
            <span aria-hidden="true" className="text-neutral-300">/</span>
            <h1 className="font-display-kb text-xl sm:text-2xl font-extrabold tracking-tight">
              KB Creative Gallery · Identidad Visual
            </h1>
          </div>

          <a
            href={buildWhatsAppUrl(
              `¡Hola KB Taller Creativo! He visto ${current.code} (${current.title}) en KB Creative Gallery y quiero una identidad visual como esta.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#D74778] text-white text-xs font-bold hover:bg-[#171717] transition-colors inline-flex items-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Quiero una identidad visual como esta
          </a>
        </div>

        {/* Project Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {allProjects.map((proj, idx) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => handleSelectProject(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                idx === activeIndex
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-neutral-700 border-black/10 hover:border-[#D74778]'
              }`}
            >
              <span className="font-mono text-[10px] opacity-75 mr-1.5">{proj.code}</span>
              {proj.title}
            </button>
          ))}
        </div>

        {/* Compact Editorial Bento Composition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Left Bento Column: Mask Reveal Comparator + Miniature Gallery + Palette */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white rounded-2xl border border-black/8 p-3.5 shadow-xs">
                <div className="flex items-center justify-between px-1 pb-2.5 text-xs text-neutral-600">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#D74778]" />
                    <span>{current.beforeImageUrl ? 'Desliza para revelar el sistema visual' : 'Vista editorial'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openZoom(
                        current.galleryImages.map((g) => ({
                          src: g.src,
                          title: `${current.code} — ${current.title}`,
                          subtitle: g.caption,
                        }))
                      )
                    }
                    className="inline-flex items-center gap-1 font-bold text-[#171717] hover:text-[#D74778] cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" /> Ampliar
                  </button>
                </div>

                {/* Compact 280px Stage (Never oversized!) */}
                <div className="relative h-[240px] sm:h-[290px] w-full rounded-xl overflow-hidden bg-[#171717] select-none">
                  <img
                    src={current.imageUrl}
                    alt={current.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />

                  {current.beforeImageUrl && (
                    <>
                      <div
                        className="absolute inset-0 overflow-hidden"
                        style={{ clipPath: `inset(0 ${100 - comparePosition}% 0 0)` }}
                      >
                        <img
                          src={current.beforeImageUrl}
                          alt={`Base ${current.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover grayscale contrast-95"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold">
                          Concepto / Base
                        </span>
                      </div>

                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-md bg-[#171717]/85 text-[#28D6BF] text-[10px] font-bold">
                        Identidad {current.code}
                      </span>

                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-white shadow pointer-events-none"
                        style={{ left: `${comparePosition}%` }}
                      >
                        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-[#171717] shadow-md flex items-center justify-center font-bold text-xs">
                          ↔
                        </div>
                      </div>

                      <input
                        type="range"
                        min={8}
                        max={92}
                        value={comparePosition}
                        onChange={(e) => setComparePosition(Number(e.target.value))}
                        aria-label="Comparador de identidad visual"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                      />
                    </>
                  )}
                </div>

                {/* Compact Individual Piece Thumbnails (Zoomable) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  {current.galleryImages.map((g, idx) => (
                    <button
                      key={`${g.src}-${idx}`}
                      type="button"
                      onClick={() =>
                        openZoom(
                          current.galleryImages.map((item) => ({
                            src: item.src,
                            title: `${current.code} — ${current.title}`,
                            subtitle: item.caption,
                          })),
                          idx
                        )
                      }
                      className="group relative h-[84px] rounded-xl overflow-hidden border border-black/10 hover:border-[#D74778] cursor-pointer"
                    >
                      <img
                        src={g.src}
                        alt={g.caption}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1.5 right-1.5 p-1 rounded bg-black/70 text-white">
                        <ZoomIn className="w-3 h-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact Interactive Color Palette */}
              <div className="bg-white rounded-2xl border border-black/8 p-4 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold text-[#171717] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#D74778]" />
                    Paleta Cromática Interactiva
                  </p>
                  <span className="font-mono text-[11px] text-neutral-500">
                    {activeSwatch || accentColor}
                  </span>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
                  {current.palette.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setActiveSwatch(hex)}
                      className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                        activeSwatch === hex ? 'border-[#171717] ring-1 ring-[#171717]' : 'border-black/10'
                      }`}
                    >
                      <div className="h-9 rounded-lg border border-black/10" style={{ backgroundColor: hex }} />
                      <span className="block font-mono text-[9px] text-neutral-600 text-center mt-1">
                        {hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Bento Column: Story, Typography, Web Link & Conversion */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-black/8 p-5 shadow-xs space-y-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1">
                  <span className="font-mono font-bold text-[#D74778]">{current.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{current.projectType}</span>
                </div>
                <h2 className="text-xl font-extrabold text-[#171717]">{current.title}</h2>
                <p className="text-xs text-neutral-500 mt-0.5">{current.clientName}</p>
              </div>

              <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">{current.description}</p>

              <div className="p-3.5 rounded-xl bg-[#F7F4EE] border border-black/6 text-xs space-y-1">
                <p className="font-bold text-[#171717]">Sistema Tipográfico</p>
                <p className="text-neutral-600">{current.typographyNote}</p>
              </div>

              <ul className="space-y-1.5">
                {current.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-neutral-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accentColor }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* Cross-Links: Related Website + Social + Experiences */}
              <div className="flex flex-wrap gap-2 pt-3 border-t border-black/8">
                {current.relatedWebUrl && (
                  <a
                    href={current.relatedWebUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#F7F4EE] border border-black/12 text-xs font-bold text-[#171717] hover:border-[#171717] inline-flex items-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#F4C430]" />
                    <span>{current.relatedWebLabel || 'Ver página web'}</span>
                  </a>
                )}
                <a
                  href={current.instagramUrl || siteSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#F7F4EE] border border-black/12 text-xs font-bold text-[#171717] hover:border-[#D74778] inline-flex items-center gap-1.5"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#D74778]" /> Redes
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/', { hash: 'testimonios' })}
                  className="px-3.5 py-2 rounded-xl bg-[#F7F4EE] border border-black/12 text-xs font-bold text-[#171717] hover:border-[#F4C430] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 text-[#F4C430]" /> Compartir valoración
                </button>
              </div>

              <a
                href={buildWhatsAppUrl(
                  `¡Hola KB Taller Creativo! Quiero una identidad visual como ${current.code} (${current.title}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#D74778] transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Quiero una identidad visual como esta
              </a>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
