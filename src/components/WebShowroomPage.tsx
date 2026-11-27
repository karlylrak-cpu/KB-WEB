import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  X,
  Eye,
  ZoomIn,
  Play,
  Pause,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackKbEvent } from '../utils/analytics.ts';
import ecommerceImg from '../assets/images/portfolio_ecommerce_app_1791837821275.jpg';
import analyticsImg from '../assets/images/case_study_analytics_1791738081226.jpg';
import workspaceImg from '../assets/images/hero_agency_workspace_1791738071569.jpg';
import marketingImg from '../assets/images/hero_marketing_digital_1791750116471.jpg';

export interface WebShowroomProject {
  id: string;
  code: string;
  slug: string;
  title: string;
  clientName: string;
  projectType: string;
  description: string;
  businessSolution?: string;
  imageUrl: string;
  liveUrl?: string;
  technologies: string[];
  features: string[];
  sectionsPreview: string[];
  accentHex: string;
  relatedIdentityRoute?: string;
}

const VERIFIED_WEB_PROJECTS: WebShowroomProject[] = [
  {
    id: 'kb-web-001',
    code: 'KB-WEB-001',
    slug: 'hs-abogados-asociados',
    title: 'HS Abogados Asociados',
    clientName: 'HS Abogados Asociados',
    projectType: 'Web Corporativa Jurídica',
    description:
      'Presencia digital sobria y estructurada para despacho jurídico, diseñada para transmitir confianza institucional, claridad en áreas de práctica y contacto directo ágil.',
    businessSolution:
      'Alineación completa entre identidad visual (KB-IDV-001) y sitio web corporativo optimizado para escritorio y móvil.',
    imageUrl: workspaceImg,
    liveUrl: 'https://www.hsabogadosasociados.com/',
    technologies: ['Arquitectura Web Responsiva', 'SEO Estructural', 'Identidad Integrada'],
    features: [
      'Estructura clara de servicios legales y contacto directo',
      'Diseño sobrio alineado al manual visual KB-IDV-001',
      'Adaptación fluida a escritorio, tablet y móvil',
    ],
    sectionsPreview: ['Portada Institucional', 'Áreas de Práctica', 'Equipo & Filosofía', 'Contacto Directo'],
    accentHex: '#1F3A5F',
    relatedIdentityRoute: '/portafolio-creativo',
  },
  {
    id: 'kb-web-002',
    code: 'KB-WEB-002',
    slug: 'crea-tu-catalogo',
    title: 'Crea tu Catálogo',
    clientName: 'Crea tu Catálogo',
    projectType: 'Plataforma de Catálogos Digitales',
    description:
      'Plataforma web diseñada para que comercios y emprendedores publiquen su catálogo digital de productos con enlace compartible y pedidos directos por WhatsApp.',
    businessSolution:
      'Reduce la fricción técnica para vender online desde el móvil sin configuraciones complejas.',
    imageUrl: ecommerceImg,
    liveUrl: 'https://www.creatucatalogo.shop/',
    technologies: ['Web App Responsiva', 'Catálogo Interactivo', 'WhatsApp Commerce'],
    features: [
      'Gestión visual de productos, fotos y precios',
      'Enlace directo optimizado para WhatsApp y redes',
      'Experiencia ágil enfocada en dispositivos móviles',
    ],
    sectionsPreview: ['Panel Visual de Productos', 'Vista Tienda Móvil', 'Enlace & QR', 'Pedido por WhatsApp'],
    accentHex: '#28D6BF',
  },
  {
    id: 'kb-web-003',
    code: 'KB-WEB-003',
    slug: 'wmos',
    title: 'WMOS',
    clientName: 'WMOS',
    projectType: 'Web Tecnológica & Marketing Digital',
    description:
      'Sitio web comercial para soluciones tecnológicas, desarrollo web, sistemas a medida, estrategias de marketing digital y formación técnica.',
    businessSolution:
      'Comunica una propuesta tecnológica integral orientada a captar leads cualificados en formato claro y directo.',
    imageUrl: marketingImg,
    liveUrl: 'https://www.somoswmos.com/',
    technologies: ['Desarrollo Web', 'E-Commerce', 'UX/UI Conversión'],
    features: [
      'Presentación modular de servicios web y sistemas a medida',
      'Enfoque claro a conversión comercial y contacto',
      'Rendimiento ligero y estructura preparada para SEO',
    ],
    sectionsPreview: ['Propuesta Tecnológica', 'Soluciones Web & Sistemas', 'Marketing Digital', 'Captación'],
    accentHex: '#F4C430',
  },
  {
    id: 'kb-web-oficial',
    code: 'KB-WEB-004',
    slug: 'kbtallercreativo',
    title: 'KB Taller Creativo',
    clientName: 'KB Taller Creativo',
    projectType: 'Ecosistema Web + Tienda + Panel CMS',
    description:
      'Nuestra propia plataforma oficial: catálogo dual España/Venezuela, portafolios interactivos, tienda de guías digitales, tickets de soporte y centro de control privado.',
    businessSolution:
      'Centraliza las 6 áreas de negocio de KB con arquitectura SEO multiruta y confidencialidad financiera en servidor.',
    imageUrl: analyticsImg,
    liveUrl: 'https://www.kbtallercreativo.com/',
    technologies: ['React 19', 'TypeScript', 'Tailwind CSS', 'Express', 'Firebase'],
    features: [
      'Catálogo dual con selector visual sin desplegables',
      'Carrito global unificado y generación de presupuestos PDF',
      'Panel privado RBAC y SEO independiente por ruta',
    ],
    sectionsPreview: ['Hero Táctil 6 Áreas', 'Catálogo Dual ES/VE', 'Portafolios Interactivos', 'KB Soporte'],
    accentHex: '#28D6BF',
  },
];

type DeviceFrame = 'desktop' | 'tablet' | 'mobile';

export const WebShowroomPage: React.FC = () => {
  const { navigate, buildWhatsAppUrl, openZoom } = useApp();
  const [cmsEntries, setCmsEntries] = useState<WebShowroomProject[]>([]);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [expandedProject, setExpandedProject] = useState<WebShowroomProject | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<DeviceFrame>('desktop');
  const [isPlayingWalkthrough, setIsPlayingWalkthrough] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'portfolio_entries'), where('status', '==', 'published'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: WebShowroomProject[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.area === 'web') {
            items.push({
              id: docSnap.id,
              code: String(d.slug || docSnap.id).toUpperCase(),
              slug: String(d.slug || docSnap.id),
              title: String(d.title || ''),
              clientName: String(d.clientName || 'Cliente KB'),
              projectType: String(d.projectType || 'Desarrollo Web'),
              description: String(d.description || ''),
              businessSolution: typeof d.businessSolution === 'string' ? d.businessSolution : undefined,
              imageUrl: String(d.imageUrl || ecommerceImg),
              liveUrl: typeof d.liveUrl === 'string' && d.liveUrl.startsWith('http') ? d.liveUrl : undefined,
              technologies: Array.isArray(d.technologies) ? d.technologies.map(String) : ['React', 'TypeScript'],
              features: Array.isArray(d.features) ? d.features.map(String) : [],
              sectionsPreview: ['Portada', 'Servicios', 'Contenido', 'Contacto'],
              accentHex: '#F4C430',
            });
          }
        });
        setCmsEntries(items);
      },
      () => setCmsEntries([])
    );
    return () => unsub();
  }, []);

  const projects = [...VERIFIED_WEB_PROJECTS, ...cmsEntries];

  const handleOpenProject = (proj: WebShowroomProject) => {
    setExpandedProject(proj);
    setSelectedDevice('desktop');
    setIsPlayingWalkthrough(true);
    trackKbEvent('request_project', { code: proj.code, area: 'web' });
  };

  const modalFrameWidth =
    selectedDevice === 'desktop'
      ? 'w-full'
      : selectedDevice === 'tablet'
        ? 'w-full max-w-md mx-auto'
        : 'w-full max-w-[260px] mx-auto';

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
              KB Web Showroom · Portafolio Web
            </h1>
          </div>

          <a
            href={buildWhatsAppUrl('¡Hola KB Taller Creativo! He visto KB Web Showroom y quiero cotizar mi página web.')}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#F4C430] hover:text-[#171717] transition-colors inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" /> Quiero una web como estas
          </a>
        </div>

        {/* Compact Intro Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-xs text-neutral-600">
          <p className="max-w-3xl leading-relaxed">
            Proyectos web reales publicados por nuestro equipo. <strong>Pasa el cursor sobre cualquier navegador</strong> (o pulsa en móvil) para activar el recorrido <em>Website Hover Preview</em>.
          </p>
          <span className="font-mono text-[11px] text-neutral-500">
            {projects.length} proyectos verificados · Sin iframes bloqueados
          </span>
        </div>

        {/* COMPACT 3-4 COLUMN INTERACTIVE GALLERY WITH WEBSITE HOVER PREVIEW */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {projects.map((project, idx) => {
            const isHoverActive = activePreviewId === project.id;
            return (
              <motion.article
                key={project.id}
                onMouseEnter={() => {
                  setActivePreviewId(project.id);
                  trackKbEvent('web_preview_hover', { code: project.code });
                }}
                onMouseLeave={() => setActivePreviewId((cur) => (cur === project.id ? null : cur))}
                onClick={() => setActivePreviewId((cur) => (cur === project.id ? null : project.id))}
                animate={{
                  rotateX: isHoverActive ? 2 : 0,
                  rotateY: isHoverActive ? -2 : 0,
                  y: isHoverActive ? -4 : 0,
                }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-2xl border border-black/10 hover:border-[#F4C430] shadow-xs hover:shadow-lg transition-shadow overflow-hidden flex flex-col justify-between kb-perspective-1200"
              >
                {/* Compact Browser Frame (195px viewport) */}
                <div>
                  <div className="bg-[#171717] px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#D74778]" />
                      <span className="w-2 h-2 rounded-full bg-[#F4C430]" />
                      <span className="w-2 h-2 rounded-full bg-[#28D6BF]" />
                    </div>
                    <span className="text-[10px] font-mono text-neutral-300 truncate">
                      {project.liveUrl?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') || project.slug}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openZoom(
                          projects.map((p) => ({
                            src: p.imageUrl,
                            title: `${p.code} — ${p.title}`,
                            subtitle: p.liveUrl || p.projectType,
                          })),
                          idx
                        );
                      }}
                      className="text-neutral-400 hover:text-[#28D6BF] cursor-pointer"
                      aria-label={`Ampliar captura de ${project.title}`}
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Website Hover Preview Vertical Scroll Viewport */}
                  <div className="relative h-[195px] overflow-hidden bg-neutral-900">
                    <motion.div
                      animate={{ y: isHoverActive ? -92 : 0 }}
                      transition={{
                        duration: isHoverActive ? 4.2 : 0.45,
                        ease: isHoverActive ? 'linear' : [0.16, 1, 0.3, 1],
                      }}
                      className="w-full"
                    >
                      <img
                        src={project.imageUrl}
                        alt={`Vista previa web ${project.title}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-[185px] object-cover"
                      />
                      {/* Progressive real-structure scroll reveal strip below fold */}
                      <div className="bg-[#171717] text-white p-3 space-y-1.5 border-t border-white/10">
                        <p className="text-[10px] font-mono text-[#F4C430]">
                          Recorrido · {project.code}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {project.sectionsPreview.map((sec) => (
                            <div
                              key={sec}
                              className="px-2 py-1 rounded bg-white/8 text-[10px] text-neutral-200 truncate"
                            >
                              {sec}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>

                    {/* Hover Overlay Prompt */}
                    <div
                      className={`absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent transition-opacity duration-200 flex items-center justify-between ${
                        isHoverActive ? 'opacity-100' : 'opacity-85'
                      }`}
                    >
                      <span className="text-[10px] font-mono font-bold text-[#F4C430]">
                        {project.code}
                      </span>
                      <span className="text-[10px] text-white/90 font-semibold">
                        {isHoverActive ? 'Recorrido activo' : 'Hover para explorar'}
                      </span>
                    </div>
                  </div>

                  {/* Compact Info Body */}
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                      <span className="truncate">{project.projectType}</span>
                    </div>
                    <h2 className="text-base font-extrabold text-[#171717] leading-snug">
                      {project.title}
                    </h2>
                    <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Exact Commercial Buttons (§12) */}
                <div className="px-3.5 pb-3.5 pt-2 border-t border-black/6 space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenProject(project);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-[#171717] text-white text-[11px] font-bold hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Explorar proyecto
                    </button>

                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="py-2 px-2.5 rounded-xl bg-[#F7F4EE] text-[#171717] border border-black/12 text-[11px] font-bold hover:border-[#171717] inline-flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Visitar web
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenProject(project);
                        }}
                        className="py-2 px-2.5 rounded-xl bg-[#F7F4EE] text-[#171717] text-[11px] font-bold cursor-pointer"
                      >
                        Detalles
                      </button>
                    )}
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      `¡Hola KB Taller Creativo! He visto ${project.code} (${project.title}) en KB Web Showroom y quiero una web como esta.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full py-2 px-3 rounded-xl bg-[#28D6BF]/20 hover:bg-[#28D6BF] text-[#171717] text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Quiero una web como esta
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Expand-on-Demand Interactive Project Modal */}
      <AnimatePresence>
        {expandedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpandedProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl border border-black/10 max-h-[90vh] overflow-y-auto"
            >
              <div className="bg-[#171717] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono text-[#F4C430]">
                    {expandedProject.code} · {expandedProject.projectType}
                  </p>
                  <h3 className="text-lg font-extrabold">{expandedProject.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  {/* Responsive Device Switcher */}
                  <div className="inline-flex p-1 rounded-xl bg-white/10">
                    {(
                      [
                        { id: 'desktop', icon: Monitor, label: 'Escritorio' },
                        { id: 'tablet', icon: Tablet, label: 'Tablet' },
                        { id: 'mobile', icon: Smartphone, label: 'Móvil' },
                      ] as const
                    ).map((dev) => {
                      const Icon = dev.icon;
                      return (
                        <button
                          key={dev.id}
                          type="button"
                          onClick={() => setSelectedDevice(dev.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                            selectedDevice === dev.id
                              ? 'bg-[#F4C430] text-[#171717]'
                              : 'text-neutral-300 hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{dev.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPlayingWalkthrough((p) => !p)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    title={isPlayingWalkthrough ? 'Pausar recorrido' : 'Reproducir recorrido'}
                  >
                    {isPlayingWalkthrough ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpandedProject(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Cerrar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Interactive Viewport Frame */}
                <div className={`${modalFrameWidth} transition-all duration-300 rounded-2xl overflow-hidden border border-black/15 bg-[#171717]`}>
                  <div className="px-3 py-1.5 bg-[#232323] text-[10px] font-mono text-neutral-300 flex items-center justify-between">
                    <span>{expandedProject.liveUrl || expandedProject.slug}</span>
                    <button
                      type="button"
                      onClick={() =>
                        openZoom([
                          {
                            src: expandedProject.imageUrl,
                            title: `${expandedProject.code} — ${expandedProject.title}`,
                            subtitle: expandedProject.liveUrl,
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 text-[#28D6BF] hover:text-white cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" /> Ampliar
                    </button>
                  </div>
                  <div className={`relative overflow-hidden ${selectedDevice === 'mobile' ? 'h-[320px]' : 'h-[260px]'}`}>
                    <motion.div
                      animate={isPlayingWalkthrough ? { y: [0, -70, 0] } : { y: 0 }}
                      transition={
                        isPlayingWalkthrough
                          ? { duration: 7, repeat: Infinity, ease: 'easeInOut' }
                          : { duration: 0.3 }
                      }
                    >
                      <img
                        src={expandedProject.imageUrl}
                        alt={expandedProject.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-[270px] object-cover"
                      />
                      <div className="p-4 bg-[#171717] text-white grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {expandedProject.sectionsPreview.map((s) => (
                          <div key={s} className="p-2 rounded-lg bg-white/8 text-[11px] font-semibold text-center">
                            {s}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-sm text-neutral-700 leading-relaxed">{expandedProject.description}</p>
                    {expandedProject.businessSolution && (
                      <p className="text-xs text-neutral-600 bg-[#F7F4EE] p-3.5 rounded-xl border border-black/8">
                        <strong className="text-[#171717]">Enfoque comercial:</strong> {expandedProject.businessSolution}
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-5 space-y-2">
                    <p className="text-xs font-bold text-[#171717]">Aspectos destacados</p>
                    <ul className="space-y-1.5">
                      {expandedProject.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-neutral-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#28D6BF] shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/8">
                  <div className="flex flex-wrap gap-2">
                    {expandedProject.relatedIdentityRoute && (
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedProject(null);
                          navigate(expandedProject.relatedIdentityRoute!);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#D74778]/12 text-[#D74778] text-xs font-bold hover:bg-[#D74778] hover:text-white transition-colors cursor-pointer"
                      >
                        Ver Identidad Visual (KB-IDV-001)
                      </button>
                    )}
                    {expandedProject.liveUrl && (
                      <a
                        href={expandedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-[#F7F4EE] border border-black/15 text-[#171717] text-xs font-bold hover:border-[#171717] inline-flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Visitar web
                      </a>
                    )}
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      `¡Hola KB Taller Creativo! Quiero una web como ${expandedProject.code} (${expandedProject.title}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] transition-colors inline-flex items-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5" /> Quiero una web como esta
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
