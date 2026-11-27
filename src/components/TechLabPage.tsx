import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Cpu,
  ArrowLeft,
  Workflow,
  Database,
  AppWindow,
  Network,
  Play,
  BookOpen,
  Send,
  CloudSun,
  Compass,
  Wrench,
  CheckCircle2,
  ZoomIn,
  FileText,
  X,
  BarChart3,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import softwareImg from '../assets/images/hero_software_dev_1791750101061.jpg';
import crmImg from '../assets/images/portfolio_saas_crm_1791837870570.jpg';
import analyticsImg from '../assets/images/case_study_analytics_1791738081226.jpg';

type LabTab = 'apps' | 'workflow' | 'crm' | 'integrations' | 'dashboard';

interface MicroAppItem {
  id: string;
  code: string;
  slug: string;
  title: string;
  projectType: string;
  description: string;
  businessSolution: string;
  imageUrl: string;
  technologies: string[];
  features: string[];
  guideCode?: string;
  guideTitle?: string;
  demoKind: 'consultor_clima' | 'futuro_espana' | 'kb_soporte' | 'custom';
}

const VERIFIED_MICROAPPS: MicroAppItem[] = [
  {
    id: 'kb-app-001',
    code: 'KB-APP-001',
    slug: 'consultor-del-clima',
    title: 'Consultor del Clima',
    projectType: 'Microaplicación Operativa · API Tiempo Real',
    description:
      'Microaplicación ágil diseñada para consultar condiciones climáticas clave por ciudad y facilitar decisiones operativas diarias desde móvil o escritorio.',
    businessSolution:
      'Demuestra cómo una microaplicación focalizada elimina pasos innecesarios y entrega información accionable en segundos.',
    imageUrl: analyticsImg,
    technologies: ['React', 'TypeScript', 'REST APIs', 'Tailwind CSS'],
    features: [
      'Consulta rápida por ciudad con temperatura, estado y viento',
      'Recomendaciones prácticas de planificación diaria',
      'Interfaz compacta optimizada para uso inmediato en móvil',
      'Incluye documentación y guía interactiva oficial KB-GUIA-001',
    ],
    guideCode: 'KB-GUIA-001',
    guideTitle: 'Guía Interactiva: Consultor del Clima',
    demoKind: 'consultor_clima',
  },
  {
    id: 'kb-app-002',
    code: 'KB-APP-002',
    slug: 'tu-futuro-en-espana',
    title: 'Tu Futuro en España',
    projectType: 'Microaplicación de Orientación & Planificación',
    description:
      'Herramienta interactiva creada para estructurar pasos, documentación, prioridades y rutas de organización para quienes proyectan estudiar, trabajar o emprender en España.',
    businessSolution:
      'Convierte procesos complejos y dispersos en un recorrido guiado, claro y organizado por etapas prácticas.',
    imageUrl: softwareImg,
    technologies: ['React', 'TypeScript', 'Flujos Guiados', 'UX Editorial'],
    features: [
      'Selector interactivo por objetivo (estudios, empleo, emprendimiento)',
      'Lista de verificación estructurada de etapas y documentación clave',
      'Experiencia clara sin sobrecarga visual para usuarios no técnicos',
      'Incluye documentación y guía interactiva oficial KB-GUIA-002',
    ],
    guideCode: 'KB-GUIA-002',
    guideTitle: 'Guía Interactiva: Tu Futuro en España',
    demoKind: 'futuro_espana',
  },
  {
    id: 'kb-sys-soporte',
    code: 'KB-SYS-003',
    slug: 'kb-soporte',
    title: 'KB Soporte — Plataforma de Tickets',
    projectType: 'Helpdesk Propio & Panel Técnico',
    description:
      'Sistema propio de soporte técnico sin registro obligatorio, con referencias KB-SUP, panel de técnicos, registro de horas, garantías e informes PDF.',
    businessSolution:
      'Aporta trazabilidad completa y confianza al cliente desde la apertura de la incidencia hasta su cierre.',
    imageUrl: crmImg,
    technologies: ['React', 'Express', 'Firestore RBAC', 'jsPDF'],
    features: [
      'Apertura sin registro y consulta segura con código privado',
      'Panel técnico privado con diagnósticos y horas',
      'Generación instantánea de informes técnicos en PDF',
    ],
    demoKind: 'kb_soporte',
  },
];

const CLIMA_PRESETS: Record<string, { temp: string; condition: string; wind: string; tip: string }> = {
  Madrid: { temp: '19 °C', condition: 'Despejado', wind: '11 km/h', tip: 'Excelente visibilidad para traslados y agenda exterior.' },
  Valencia: { temp: '22 °C', condition: 'Soleado con brisa', wind: '14 km/h', tip: 'Clima templado ideal para entregas y actividad comercial.' },
  Caracas: { temp: '25 °C', condition: 'Parcialmente nublado', wind: '9 km/h', tip: 'Planificar desplazamientos antes de nubosidad vespertina.' },
};

const ESPANA_PATHS: Record<string, { title: string; steps: string[] }> = {
  emprender: {
    title: 'Ruta Emprendimiento / Autónomo',
    steps: [
      'Definición del proyecto y validación de requisitos de residencia/actividad.',
      'Preparación de documentación personal apostillada y NIE.',
      'Plan de lanzamiento comercial, identidad digital y presencia web.',
    ],
  },
  estudios: {
    title: 'Ruta Estudios & Formación',
    steps: [
      'Selección de programa acreditado y calendario de admisión.',
      'Recopilación de seguro médico, solvencia y carta de aceptación.',
      'Empadronamiento y trámites iniciales tras la llegada.',
    ],
  },
  trabajo: {
    title: 'Ruta Profesional & Empleo',
    steps: [
      'Adaptación de perfil profesional, portafolio y homologaciones.',
      'Organización de trámites administrativos y citas previas.',
      'Planificación financiera inicial para los primeros meses.',
    ],
  },
};

const WORKFLOW_STEPS = [
  { step: '01', title: 'Entrada Web / WhatsApp', tech: 'Webhook HTTPS', desc: 'Captura estructurada sin fricción para el usuario.' },
  { step: '02', title: 'Validación Backend', tech: 'Node.js API', desc: 'Reglas de negocio, permisos y protección financiera.' },
  { step: '03', title: 'Odoo / CRM / Firestore', tech: 'Sincronización', desc: 'Registro automático en pipeline, inventario o tickets.' },
  { step: '04', title: 'PDF & Notificación', tech: 'Entrega Real', desc: 'Emisión de justificantes, enlaces temporales y seguimiento.' },
];

export const TechLabPage: React.FC = () => {
  const { currentPath, navigate, buildWhatsAppUrl, queryParams, openZoom } = useApp();
  const [cmsEntries, setCmsEntries] = useState<MicroAppItem[]>([]);
  const [activeTab, setActiveTab] = useState<LabTab>('apps');
  const [selectedApp, setSelectedApp] = useState<MicroAppItem>(VERIFIED_MICROAPPS[0]);
  const [featuresModalApp, setFeaturesModalApp] = useState<MicroAppItem | null>(null);
  const [selectedCity, setSelectedCity] = useState('Madrid');
  const [espanaGoal, setEspanaGoal] = useState<keyof typeof ESPANA_PATHS>('emprender');

  useEffect(() => {
    const tabParam = queryParams.get('tab') || queryParams.get('focus');
    const appParam = queryParams.get('app')?.toUpperCase();

    if (currentPath === '/crm' || tabParam === 'crm') setActiveTab('crm');
    else if (currentPath === '/automatizaciones' || tabParam === 'bots' || tabParam === 'workflows')
      setActiveTab('workflow');
    else if (tabParam === 'integraciones' || tabParam === 'integrations') setActiveTab('integrations');
    else setActiveTab('apps');

    if (appParam) {
      const found = VERIFIED_MICROAPPS.find((a) => a.code === appParam);
      if (found) setSelectedApp(found);
    }
  }, [currentPath, queryParams]);

  useEffect(() => {
    const q = query(collection(db, 'portfolio_entries'), where('status', '==', 'published'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: MicroAppItem[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.area === 'tech') {
            items.push({
              id: docSnap.id,
              code: String(d.slug || docSnap.id).toUpperCase(),
              slug: String(d.slug || docSnap.id),
              title: String(d.title || ''),
              projectType: String(d.projectType || 'Software & Automatización'),
              description: String(d.description || ''),
              businessSolution: String(d.businessSolution || 'Solución tecnológica a medida.'),
              imageUrl: String(d.imageUrl || softwareImg),
              technologies: Array.isArray(d.technologies) ? d.technologies.map(String) : ['TypeScript', 'Node.js'],
              features: Array.isArray(d.features) ? d.features.map(String) : [],
              demoKind: 'custom',
            });
          }
        });
        setCmsEntries(items);
      },
      () => setCmsEntries([])
    );
    return () => unsub();
  }, []);

  const allApps = [...VERIFIED_MICROAPPS, ...cmsEntries];
  const clima = CLIMA_PRESETS[selectedCity] || CLIMA_PRESETS.Madrid;
  const espanaPlan = ESPANA_PATHS[espanaGoal];

  return (
    <div className="pt-20 pb-16 min-h-screen bg-[#111214] text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Engineering Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 mb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Inicio
            </button>
            <span aria-hidden="true" className="text-neutral-700">/</span>
            <h1 className="font-display-kb text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#B9DF16]" />
              <span>KB Tech Lab · Software &amp; Microaplicaciones</span>
            </h1>
          </div>

          <a
            href={buildWhatsAppUrl('¡Hola KB Taller Creativo! Quiero solicitar una microaplicación, CRM o automatización.')}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#B9DF16] text-[#171717] text-xs font-extrabold hover:bg-white transition-colors inline-flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Solicitar una aplicación similar
          </a>
        </div>

        {/* Official Promise Strip (§14) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#181A1E] border border-[#B9DF16]/25 mb-5 text-xs">
          <p className="text-neutral-200 font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#B9DF16] shrink-0" />
            <span>Todas nuestras microaplicaciones cuentan con una guía personalizada de uso.</span>
          </p>
          <button
            type="button"
            onClick={() => navigate('/guias-interactivas')}
            className="text-[#28D6BF] hover:text-white font-bold cursor-pointer whitespace-nowrap"
          >
            Ir a Guías Interactivas →
          </button>
        </div>

        {/* Compact Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(
            [
              { id: 'apps', label: 'Microaplicaciones', icon: AppWindow },
              { id: 'workflow', label: 'Workflow & Bots', icon: Workflow },
              { id: 'crm', label: 'CRM & Odoo', icon: Database },
              { id: 'integrations', label: 'Integration Map', icon: Network },
              { id: 'dashboard', label: 'Arquitectura', icon: BarChart3 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  activeTab === t.id
                    ? 'bg-[#B9DF16] text-[#171717] border-[#B9DF16]'
                    : 'bg-[#181A1E] text-neutral-300 border-white/10 hover:border-[#B9DF16]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'apps' && (
            <motion.div
              key="apps"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              {/* COMPACT 3-COLUMN MICROAPP GALLERY (160px THUMBNAILS) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allApps.map((app, idx) => {
                  const isSel = selectedApp.id === app.id;
                  return (
                    <article
                      key={app.id}
                      onClick={() => setSelectedApp(app)}
                      className={`rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                        isSel
                          ? 'bg-[#1D2026] border-[#B9DF16] shadow-[0_0_24px_rgba(185,223,22,0.12)]'
                          : 'bg-[#181A1E] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="relative h-[160px] overflow-hidden bg-black">
                          <img
                            src={app.imageUrl}
                            alt={`${app.code} — ${app.title}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-80"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#181A1E] via-transparent to-black/40" />
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/80 text-[#B9DF16] font-mono text-[10px] font-bold">
                            {app.code}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openZoom(
                                allApps.map((a) => ({
                                  src: a.imageUrl,
                                  title: `${a.code} — ${a.title}`,
                                  subtitle: a.projectType,
                                })),
                                idx
                              );
                            }}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/75 text-white hover:bg-[#B9DF16] hover:text-[#171717] cursor-pointer"
                            aria-label={`Ampliar interfaz de ${app.title}`}
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="p-4 space-y-2">
                          <p className="text-[11px] text-neutral-400">{app.projectType}</p>
                          <h2 className="text-base font-extrabold text-white leading-snug">{app.title}</h2>
                          <p className="text-xs text-neutral-300 leading-relaxed line-clamp-3">
                            {app.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono text-neutral-400">
                            {app.technologies.slice(0, 4).map((tech, i) => (
                              <span key={tech}>
                                {tech}
                                {i < Math.min(app.technologies.length, 4) - 1 ? ' ·' : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Exact Required 4 Action Buttons (§14) */}
                      <div className="p-4 pt-2 border-t border-white/8 space-y-1.5">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedApp(app);
                            }}
                            className="py-2 px-2.5 rounded-xl bg-[#B9DF16] text-[#171717] text-[11px] font-extrabold hover:bg-white transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3" /> Explorar aplicación
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFeaturesModalApp(app);
                            }}
                            className="py-2 px-2.5 rounded-xl bg-white/10 text-white text-[11px] font-bold hover:bg-white/20 transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-3 h-3" /> Ver funcionalidades
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {app.guideCode ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/guias-interactivas?guide=${encodeURIComponent(app.guideCode!)}`);
                              }}
                              className="py-2 px-2.5 rounded-xl bg-[#8064C4]/30 border border-[#8064C4]/50 text-[#D7CAFA] hover:bg-[#8064C4] hover:text-white text-[11px] font-bold transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <BookOpen className="w-3 h-3" /> Ver guía interactiva
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate('/soporte');
                              }}
                              className="py-2 px-2.5 rounded-xl bg-white/8 text-neutral-200 hover:bg-white/15 text-[11px] font-bold cursor-pointer"
                            >
                              Abrir módulo
                            </button>
                          )}

                          <a
                            href={buildWhatsAppUrl(
                              `¡Hola KB Taller Creativo! He explorado ${app.code} (${app.title}) y quiero solicitar una aplicación similar.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="py-2 px-2.5 rounded-xl bg-white/5 border border-white/12 text-neutral-200 hover:border-[#28D6BF] hover:text-[#28D6BF] text-[11px] font-bold text-center truncate"
                          >
                            Solicitar similar
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* INTERACTIVE LIVE SANDBOX STAGE FOR SELECTED MICROAPP */}
              <div className="rounded-2xl bg-[#181A1E] border border-white/10 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10">
                  <div>
                    <p className="text-[11px] font-mono text-[#28D6BF]">
                      Vista Previa Interactiva · {selectedApp.code}
                    </p>
                    <h3 className="text-lg font-extrabold text-white">{selectedApp.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedApp.guideCode && (
                      <button
                        type="button"
                        onClick={() => navigate(`/guias-interactivas?guide=${encodeURIComponent(selectedApp.guideCode!)}`)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#8064C4] text-white text-xs font-bold hover:bg-white hover:text-[#171717] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Abrir {selectedApp.guideCode} (3,00 €)
                      </button>
                    )}
                    <a
                      href={buildWhatsAppUrl(
                        `¡Hola KB! Quiero solicitar una aplicación similar a ${selectedApp.code} (${selectedApp.title}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-[#B9DF16] text-[#171717] text-xs font-extrabold hover:bg-white transition-colors"
                    >
                      Solicitar una aplicación similar
                    </a>
                  </div>
                </div>

                {selectedApp.demoKind === 'consultor_clima' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-5 space-y-3">
                      <p className="text-xs font-bold text-[#B9DF16] flex items-center gap-1.5">
                        <CloudSun className="w-4 h-4" /> Selecciona ciudad de consulta
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {Object.keys(CLIMA_PRESETS).map((city) => (
                          <button
                            key={city}
                            type="button"
                            onClick={() => setSelectedCity(city)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              selectedCity === city
                                ? 'bg-[#B9DF16] text-[#171717]'
                                : 'bg-white/8 text-neutral-300 hover:bg-white/15'
                            }`}
                          >
                            {city}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-neutral-400 leading-relaxed">{selectedApp.businessSolution}</p>
                    </div>
                    <div className="lg:col-span-7 grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-[#111214] border border-white/10">
                        <span className="text-[10px] text-neutral-400 block">Temperatura</span>
                        <strong className="text-xl font-extrabold text-white tabular-nums">{clima.temp}</strong>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#111214] border border-white/10">
                        <span className="text-[10px] text-neutral-400 block">Condición</span>
                        <strong className="text-sm font-bold text-[#28D6BF]">{clima.condition}</strong>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#111214] border border-white/10">
                        <span className="text-[10px] text-neutral-400 block">Viento</span>
                        <strong className="text-sm font-bold text-white tabular-nums">{clima.wind}</strong>
                      </div>
                      <div className="col-span-3 p-3 rounded-xl bg-[#111214] border border-white/10 text-xs text-neutral-300">
                        <strong className="text-[#B9DF16]">Orientación:</strong> {clima.tip}
                      </div>
                    </div>
                  </div>
                )}

                {selectedApp.demoKind === 'futuro_espana' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    <div className="lg:col-span-5 space-y-3">
                      <p className="text-xs font-bold text-[#28D6BF] flex items-center gap-1.5">
                        <Compass className="w-4 h-4" /> Elige tu perfil de planificación en España
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { id: 'emprender', label: 'Emprender' },
                            { id: 'estudios', label: 'Estudios' },
                            { id: 'trabajo', label: 'Empleo' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setEspanaGoal(opt.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              espanaGoal === opt.id
                                ? 'bg-[#28D6BF] text-[#171717]'
                                : 'bg-white/8 text-neutral-300 hover:bg-white/15'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-neutral-400 leading-relaxed">{selectedApp.businessSolution}</p>
                    </div>
                    <div className="lg:col-span-7 p-4 rounded-xl bg-[#111214] border border-white/10 space-y-2.5">
                      <p className="text-xs font-bold text-[#B9DF16]">{espanaPlan.title}</p>
                      <ul className="space-y-2">
                        {espanaPlan.steps.map((st, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-neutral-200">
                            <CheckCircle2 className="w-4 h-4 text-[#28D6BF] shrink-0 mt-0.5" />
                            <span>{st}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {selectedApp.demoKind === 'kb_soporte' && (
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#111214] border border-white/10">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#28D6BF] flex items-center gap-1.5">
                        <Wrench className="w-4 h-4" /> Plataforma en producción dentro de este mismo ecosistema
                      </p>
                      <p className="text-xs text-neutral-300">
                        Prueba el flujo real de apertura de ticket sin registro, consulta por código privado y panel técnico.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/soporte')}
                      className="px-4 py-2 rounded-xl bg-[#28D6BF] text-[#171717] text-xs font-extrabold cursor-pointer"
                    >
                      Abrir KB Soporte en vivo
                    </button>
                  </div>
                )}

                {selectedApp.demoKind === 'custom' && (
                  <p className="text-xs text-neutral-300 leading-relaxed">{selectedApp.description}</p>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'workflow' && (
            <motion.div
              key="workflow"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-3.5"
            >
              {WORKFLOW_STEPS.map((s) => (
                <div key={s.step} className="p-4 rounded-2xl bg-[#181A1E] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#B9DF16] font-bold">{s.step}</span>
                    <span className="text-neutral-400">{s.tech}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'crm' && (
            <motion.div
              key="crm"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
            >
              {[
                { col: 'Captación', color: '#F4C430', cards: ['Consultas Web & Catálogo', 'Solicitudes Mayoristas ES/VE'] },
                { col: 'Diagnóstico', color: '#28D6BF', cards: ['Integración Odoo ERP', 'Automatización WhatsApp'] },
                { col: 'Implementación', color: '#B9DF16', cards: ['Microaplicaciones KB-APP', 'Dashboards Operativos'] },
                { col: 'Operación', color: '#8064C4', cards: ['KB Soporte Tickets', 'Guías & Formación'] },
              ].map((stage) => (
                <div key={stage.col} className="p-4 rounded-2xl bg-[#181A1E] border border-white/10 space-y-2.5">
                  <p className="text-xs font-bold" style={{ color: stage.color }}>
                    {stage.col}
                  </p>
                  {stage.cards.map((c) => (
                    <div key={c} className="p-3 rounded-xl bg-[#111214] border border-white/8 text-xs text-neutral-200">
                      {c}
                    </div>
                  ))}
                </div>
              ))}
            </motion.div>
          )}

          {(activeTab === 'integrations' || activeTab === 'dashboard') && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              {[
                { name: 'Odoo ERP', desc: 'Conexión de inventario, pedidos y facturación mediante API segura.' },
                { name: 'Stripe · PayPal · Binance Pay', desc: 'Arquitectura modular de pagos con verificación por webhook en servidor.' },
                { name: 'WhatsApp Business', desc: 'Mensajería contextual por producto, proyecto y ticket técnico.' },
                { name: 'Firebase Auth & Firestore RBAC', desc: 'Control de accesos por rol sin credenciales en cliente.' },
                { name: 'Node.js / Express Privado', desc: 'Cálculos financieros y almacenamiento de archivos digitales fuera del alcance público.' },
                { name: 'Informes & Presupuestos PDF', desc: 'Generación instantánea de documentación comercial y técnica.' },
              ].map((node) => (
                <div key={node.name} className="p-4 rounded-2xl bg-[#181A1E] border border-white/10">
                  <h3 className="text-sm font-bold text-[#B9DF16] mb-1">{node.name}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{node.desc}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Functionalities & Documentation Modal */}
      <AnimatePresence>
        {featuresModalApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFeaturesModalApp(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full bg-[#181A1E] text-white rounded-3xl border border-white/15 overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-mono text-[#B9DF16]">{featuresModalApp.code}</p>
                  <h3 className="text-lg font-extrabold">{featuresModalApp.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFeaturesModalApp(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-xs text-neutral-300 leading-relaxed">{featuresModalApp.description}</p>
                <ul className="space-y-2">
                  {featuresModalApp.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-neutral-200">
                      <CheckCircle2 className="w-4 h-4 text-[#B9DF16] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                  {featuresModalApp.guideCode && (
                    <button
                      type="button"
                      onClick={() => {
                        const code = featuresModalApp.guideCode!;
                        setFeaturesModalApp(null);
                        navigate(`/guias-interactivas?guide=${encodeURIComponent(code)}`);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#8064C4] text-white text-xs font-bold cursor-pointer"
                    >
                      Ver guía interactiva ({featuresModalApp.guideCode})
                    </button>
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      `¡Hola KB! Quiero solicitar una aplicación similar a ${featuresModalApp.code} (${featuresModalApp.title}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#B9DF16] text-[#171717] text-xs font-extrabold"
                  >
                    Solicitar una aplicación similar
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
