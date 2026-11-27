import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Lock,
  ShoppingBag,
  CheckCircle2,
  ShieldCheck,
  List,
  Layers,
  Cpu,
  Eye,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackKbEvent } from '../utils/analytics.ts';
import workshopImg from '../assets/images/hero_formacion_academica_1791750085127.jpg';
import analyticsImg from '../assets/images/case_study_analytics_1791738081226.jpg';
import softwareImg from '../assets/images/hero_software_dev_1791750101061.jpg';

export interface OfficialGuideItem {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  author: string;
  level: 'Inicial' | 'Intermedio' | 'Avanzado';
  price: number;
  currency: 'EUR' | 'USD';
  formatLabel: string;
  coverUrl: string;
  relatedAppCode?: string;
  relatedAppName?: string;
  samplePages: Array<{ page: number; chapter: string; title: string; body: string; locked?: boolean }>;
}

interface UserLibraryEntry {
  id: string;
  guideSlug: string;
  guideTitle: string;
  orderRef: string;
  mode: 'test' | 'live';
}

const OFFICIAL_KB_GUIDES: OfficialGuideItem[] = [
  {
    id: 'kb-guia-001',
    code: 'KB-GUIA-001',
    slug: 'kb-guia-001',
    title: 'Guía Interactiva: Consultor del Clima',
    description:
      'Manual interactivo oficial vinculado a la microaplicación KB-APP-001 Consultor del Clima: uso práctico, interpretación de indicadores y flujo operativo paso a paso.',
    category: 'Guía de Microaplicación',
    author: 'KB Talleres & Formación',
    level: 'Inicial',
    price: 3.0,
    currency: 'EUR',
    formatLabel: 'PDF Interactivo',
    coverUrl: analyticsImg,
    relatedAppCode: 'KB-APP-001',
    relatedAppName: 'Consultor del Clima',
    samplePages: [
      {
        page: 1,
        chapter: 'Muestra 01 · Introducción',
        title: 'KB-GUIA-001 · Consultor del Clima',
        body: 'Esta guía acompaña paso a paso a la microaplicación KB-APP-001 para aprovechar al máximo las consultas climáticas, alertas rápidas y criterios operativos diarios.',
      },
      {
        page: 2,
        chapter: 'Muestra 02 · Flujo de Uso',
        title: 'Cómo interpretar cada parámetro en segundos',
        body: 'Aprende a combinar temperatura, condición atmosférica y viento para tomar decisiones prácticas de agenda, envíos o eventos en España y Latinoamérica.',
      },
      {
        page: 3,
        chapter: 'Documento Completo Protegido',
        title: 'Contenido completo disponible tras confirmar la compra',
        body: 'El archivo completo de KB-GUIA-001 permanece protegido en servidor privado y se entrega mediante enlace temporal firmado tras verificar el pago (3,00 €).',
        locked: true,
      },
    ],
  },
  {
    id: 'kb-guia-002',
    code: 'KB-GUIA-002',
    slug: 'kb-guia-002',
    title: 'Guía Interactiva: Tu Futuro en España',
    description:
      'Guía práctica interactiva vinculada a KB-APP-002 Tu Futuro en España: organización por etapas, listas de verificación y claves claras para proyectar tu llegada o emprendimiento.',
    category: 'Guía de Microaplicación',
    author: 'KB Talleres & Formación',
    level: 'Inicial',
    price: 3.0,
    currency: 'EUR',
    formatLabel: 'PDF Interactivo',
    coverUrl: softwareImg,
    relatedAppCode: 'KB-APP-002',
    relatedAppName: 'Tu Futuro en España',
    samplePages: [
      {
        page: 1,
        chapter: 'Muestra 01 · Hoja de Ruta',
        title: 'KB-GUIA-002 · Tu Futuro en España',
        body: 'Diseñada junto a la microaplicación KB-APP-002 para ordenar tu proceso por objetivos claros: estudios, empleo o emprendimiento en España.',
      },
      {
        page: 2,
        chapter: 'Muestra 02 · Preparación',
        title: 'Checklist de etapas y documentación esencial',
        body: 'Estructura tiempos, prioridades y trámites iniciales con un lenguaje humano, práctico y libre de tecnicismos innecesarios.',
      },
      {
        page: 3,
        chapter: 'Documento Completo Protegido',
        title: 'Contenido completo disponible tras confirmar la compra',
        body: 'El documento interactivo completo de KB-GUIA-002 se entrega de forma segura mediante enlace temporal firmado al confirmar la compra (3,00 €).',
        locked: true,
      },
    ],
  },
];

export const LearningLibraryPage: React.FC = () => {
  const {
    navigate,
    user,
    setAuthModalOpen,
    queryParams,
    addToGlobalCart,
    openZoom,
  } = useApp();

  const [cmsGuides, setCmsGuides] = useState<OfficialGuideItem[]>([]);
  const [libraryItems, setLibraryItems] = useState<UserLibraryEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'catalog' | 'reader' | 'library'>('catalog');
  const [paymentMessage, setPaymentMessage] = useState<string>('');

  // Interactive Reader State
  const [readerGuide, setReaderGuide] = useState<OfficialGuideItem>(OFFICIAL_KB_GUIDES[0]);
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [pageFlipEnabled, setPageFlipEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showIndex, setShowIndex] = useState(true);

  useEffect(() => {
    const t = queryParams.get('tab');
    const g = queryParams.get('guide')?.toUpperCase();
    if (t === 'biblioteca' || t === 'library') setActiveTab('library');
    else if (t === 'visor') setActiveTab('reader');

    if (g) {
      const found = OFFICIAL_KB_GUIDES.find((item) => item.code === g);
      if (found) {
        setReaderGuide(found);
        setCurrentPage(0);
        setActiveTab('reader');
      }
    }
  }, [queryParams]);

  useEffect(() => {
    fetch('/api/guides/payment-status')
      .then((r) => r.json())
      .then((d) => setPaymentMessage(d.message || ''))
      .catch(() => setPaymentMessage(''));
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'learning_guides'), where('status', '==', 'published'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: OfficialGuideItem[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const slug = String(d.slug || docSnap.id);
          if (slug === 'kb-guia-001' || slug === 'kb-guia-002') return;
          list.push({
            id: docSnap.id,
            code: slug.toUpperCase(),
            slug,
            title: String(d.title || ''),
            description: String(d.description || ''),
            category: String(d.category || 'Formación KB'),
            author: String(d.author || 'KB Talleres & Formación'),
            level: (d.level as OfficialGuideItem['level']) || 'Inicial',
            price: Number(d.price || 0),
            currency: d.currency === 'USD' ? 'USD' : 'EUR',
            formatLabel: 'PDF Interactivo',
            coverUrl: String(d.coverUrl || workshopImg),
            samplePages: [
              {
                page: 1,
                chapter: 'Muestra Autorizada',
                title: String(d.title || ''),
                body: String(d.description || ''),
              },
              {
                page: 2,
                chapter: 'Archivo Protegido',
                title: 'Disponible tras compra verificada',
                body: 'El archivo completo se descarga mediante enlace temporal firmado desde almacenamiento privado.',
                locked: true,
              },
            ],
          });
        });
        setCmsGuides(list);
      },
      () => setCmsGuides([])
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setLibraryItems([]);
      return;
    }
    const q = collection(db, 'users', user.uid, 'library');
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: UserLibraryEntry[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          items.push({
            id: docSnap.id,
            guideSlug: String(d.guideSlug || ''),
            guideTitle: String(d.guideTitle || ''),
            orderRef: String(d.orderRef || ''),
            mode: d.mode === 'live' ? 'live' : 'test',
          });
        });
        setLibraryItems(items);
      },
      () => setLibraryItems([])
    );
    return () => unsub();
  }, [user]);

  const allGuides = [...OFFICIAL_KB_GUIDES, ...cmsGuides];

  const handleOpenPreview = (guide: OfficialGuideItem) => {
    setReaderGuide(guide);
    setCurrentPage(0);
    setZoom(100);
    setActiveTab('reader');
    trackKbEvent('view_guide', { code: guide.code });
  };

  const handleAddGuideToCart = (guide: OfficialGuideItem) => {
    addToGlobalCart({
      sku: guide.code,
      name: guide.title,
      kind: 'digital',
      imageUrl: guide.coverUrl,
      variant: guide.formatLabel,
      quantity: 1,
      unitPrice: guide.price,
      currency: guide.currency,
      quoteOnly: false,
    });
  };

  const handleAddBothOfficialGuides = () => {
    OFFICIAL_KB_GUIDES.forEach((g) => handleAddGuideToCart(g));
  };

  const activePage = readerGuide.samplePages[currentPage] || readerGuide.samplePages[0];

  return (
    <div className="pt-20 pb-16 min-h-screen bg-[#F7F4EE] text-[#171717]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Top Header */}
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
              Guías Interactivas · KB Talleres &amp; Formación
            </h1>
          </div>

          <button
            type="button"
            onClick={handleAddBothOfficialGuides}
            className="px-4 py-2 rounded-xl bg-[#8064C4] text-white text-xs font-bold hover:bg-[#171717] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Añadir ambas guías (6,00 €)
          </button>
        </div>

        {/* Compact Intro & Payment Security Note */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 text-xs text-neutral-600">
          <p className="max-w-3xl leading-relaxed">
            <strong className="text-[#8064C4]">«Aprende. Aplica. Crea»</strong> — Explora muestras autorizadas antes de comprar. Cada guía interactiva tiene un precio de <strong>3,00 €</strong> (ambas por <strong>6,00 €</strong> exactos) y está vinculada a su microaplicación oficial.
          </p>
          {paymentMessage && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8064C4] shrink-0" />
              <span>Stripe · PayPal · Binance Pay (Entorno pruebas)</span>
            </span>
          )}
        </div>

        {/* Compact Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(
            [
              { id: 'catalog', label: 'Catálogo de Guías' },
              { id: 'reader', label: 'Visor de Muestras' },
              { id: 'library', label: 'Mi Biblioteca' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activeTab === tab.id
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-neutral-700 border-black/10 hover:border-[#8064C4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: COMPACT DIGITAL GUIDES CATALOG (145px COVER HEIGHT) */}
        {activeTab === 'catalog' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {allGuides.map((guide, idx) => (
              <article
                key={guide.id}
                className="bg-white rounded-2xl border border-black/8 hover:border-[#8064C4] shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Compact 150px Cover with Zoom */}
                  <div className="relative h-[150px] bg-[#171717] overflow-hidden group">
                    <img
                      src={guide.coverUrl}
                      alt={guide.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#8064C4] text-white font-mono text-[10px] font-bold">
                      {guide.code}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openZoom(
                          allGuides.map((g) => ({
                            src: g.coverUrl,
                            title: `${g.code} — ${g.title}`,
                            subtitle: `${g.formatLabel} · ${g.price.toFixed(2).replace('.', ',')} €`,
                          })),
                          idx
                        )
                      }
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/75 text-white hover:bg-[#8064C4] cursor-pointer"
                      aria-label={`Ampliar portada de ${guide.title}`}
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <span className="absolute bottom-2.5 left-2.5 text-[11px] font-semibold text-white/95">
                      {guide.formatLabel} · {guide.level}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <h2 className="text-base font-extrabold text-[#171717] leading-snug">
                      {guide.title}
                    </h2>
                    <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                      {guide.description}
                    </p>
                    {guide.relatedAppCode && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/microaplicaciones?app=${encodeURIComponent(guide.relatedAppCode!)}`)
                        }
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8064C4] hover:text-[#171717] cursor-pointer"
                      >
                        <Cpu className="w-3.5 h-3.5" />
                        <span>Explorar microapp {guide.relatedAppCode}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t border-black/6 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-[#171717] tabular-nums">
                      {guide.currency === 'EUR'
                        ? `${guide.price.toFixed(2).replace('.', ',')} €`
                        : `$${guide.price.toFixed(2)}`}
                    </span>
                    <span className="text-[11px] text-neutral-500">Descarga protegida</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(guide)}
                      className="py-2 rounded-xl bg-[#F7F4EE] hover:bg-neutral-200 text-[#171717] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Vista previa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddGuideToCart(guide)}
                      className="py-2 rounded-xl bg-[#171717] hover:bg-[#8064C4] text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Comprar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* TAB 2: INTERACTIVE SAMPLE VIEWER (PAGE FLIP, ZOOM, THUMBNAILS, INDEX, FULLSCREEN) */}
        {activeTab === 'reader' && (
          <div
            className={`bg-[#171717] text-white rounded-2xl border border-white/10 overflow-hidden shadow-xl ${
              isFullscreen ? 'fixed inset-3 z-50 flex flex-col' : ''
            }`}
          >
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#202226] border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowIndex((v) => !v)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  title="Mostrar/ocultar índice"
                >
                  <List className="w-4 h-4" />
                </button>
                <div>
                  <p className="text-xs font-bold">
                    {readerGuide.code} · {readerGuide.title}
                  </p>
                  <p className="text-[10px] text-neutral-400">
                    Página {currentPage + 1} de {readerGuide.samplePages.length} · Muestra independiente (PDF completo protegido)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {OFFICIAL_KB_GUIDES.map((g) => (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => {
                      setReaderGuide(g);
                      setCurrentPage(0);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                      readerGuide.code === g.code
                        ? 'bg-[#8064C4] text-white'
                        : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                    }`}
                  >
                    {g.code}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPageFlipEnabled((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                    pageFlipEnabled
                      ? 'bg-[#28D6BF] text-[#171717] border-[#28D6BF]'
                      : 'bg-white/5 border-white/15 text-neutral-300'
                  }`}
                >
                  <Layers className="w-3 h-3 inline mr-1" />
                  Page Flip {pageFlipEnabled ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(85, z - 10))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  aria-label="Alejar"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono w-9 text-center tabular-nums">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(125, z + 10))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  aria-label="Acercar"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  aria-label="Pantalla completa"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-[420px]">
              {showIndex && (
                <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-white/10 p-3.5 bg-[#141518] space-y-2">
                  <p className="text-[10px] font-bold uppercase text-neutral-400">Índice &amp; Miniaturas</p>
                  {readerGuide.samplePages.map((pg, idx) => (
                    <button
                      key={pg.page}
                      type="button"
                      onClick={() => setCurrentPage(idx)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        idx === currentPage
                          ? 'bg-[#8064C4]/30 border-[#8064C4] text-white'
                          : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <span className="block text-[10px] font-mono text-[#28D6BF]">Pág. {pg.page}</span>
                        <span className="text-xs font-semibold truncate block">{pg.chapter}</span>
                      </div>
                      {pg.locked && <Lock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />}
                    </button>
                  ))}

                  {readerGuide.relatedAppCode && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/microaplicaciones?app=${encodeURIComponent(readerGuide.relatedAppCode!)}`)
                      }
                      className="w-full mt-3 py-2 px-3 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-[#B9DF16] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Cpu className="w-3.5 h-3.5" /> Ir a {readerGuide.relatedAppCode}
                    </button>
                  )}
                </div>
              )}

              <div
                className={`${
                  showIndex ? 'lg:col-span-9' : 'lg:col-span-12'
                } p-5 sm:p-8 flex flex-col items-center justify-between bg-[#1B1D21]`}
              >
                <div className="w-full max-w-xl my-auto kb-perspective-1200">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${readerGuide.code}-${activePage.page}`}
                      initial={pageFlipEnabled ? { opacity: 0, rotateY: -14 } : { opacity: 0 }}
                      animate={{ opacity: 1, rotateY: 0 }}
                      exit={pageFlipEnabled ? { opacity: 0, rotateY: 14 } : { opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      style={{ transform: `scale(${zoom / 100})` }}
                      className="bg-[#F7F4EE] text-[#171717] rounded-2xl p-6 sm:p-8 shadow-2xl border border-black/10 min-h-[270px] flex flex-col justify-between origin-center"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold text-neutral-500 pb-2.5 mb-4 border-b border-black/10">
                          <span>KB Talleres &amp; Formación · {readerGuide.code}</span>
                          <span>Pág. {activePage.page}</span>
                        </div>
                        <p className="text-xs font-bold text-[#8064C4] mb-1">{activePage.chapter}</p>
                        <h3 className="text-xl font-extrabold mb-3">{activePage.title}</h3>
                        {activePage.locked ? (
                          <div className="p-5 rounded-xl bg-[#171717] text-white text-center space-y-3">
                            <Lock className="w-6 h-6 text-[#28D6BF] mx-auto" />
                            <p className="text-xs text-neutral-300 leading-relaxed">{activePage.body}</p>
                            <button
                              type="button"
                              onClick={() => handleAddGuideToCart(readerGuide)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8064C4] hover:bg-[#28D6BF] hover:text-[#171717] text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" /> Añadir al carrito (
                              {readerGuide.price.toFixed(2).replace('.', ',')} €)
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm text-neutral-700 leading-relaxed">{activePage.body}</p>
                        )}
                      </div>
                      <div className="pt-4 mt-4 border-t border-black/10 flex items-center justify-between text-[11px] text-neutral-500">
                        <span>«Aprende. Aplica. Crea»</span>
                        <span>www.kbtallercreativo.com</span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex items-center gap-4 mt-6">
                  <button
                    type="button"
                    disabled={currentPage === 0}
                    onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-white/10 text-white text-xs font-bold disabled:opacity-35 hover:bg-white/20 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Anterior
                  </button>
                  <span className="text-xs font-mono text-neutral-300 tabular-nums">
                    {currentPage + 1} / {readerGuide.samplePages.length}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage === readerGuide.samplePages.length - 1}
                    onClick={() => setCurrentPage((p) => Math.min(readerGuide.samplePages.length - 1, p + 1))}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-white/10 text-white text-xs font-bold disabled:opacity-35 hover:bg-white/20 cursor-pointer"
                  >
                    Siguiente <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: USER DIGITAL LIBRARY */}
        {activeTab === 'library' && (
          <div className="bg-white rounded-2xl border border-black/8 p-6 shadow-xs">
            {!user ? (
              <div className="text-center py-6 max-w-md mx-auto space-y-3">
                <BookOpen className="w-8 h-8 text-[#8064C4] mx-auto" />
                <h2 className="text-lg font-extrabold text-[#171717]">Tu Biblioteca Digital KB</h2>
                <p className="text-xs text-neutral-600">
                  Inicia sesión con Google para consultar tus guías adquiridas y acceder a tus descargas verificadas.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#8064C4] transition-colors cursor-pointer"
                >
                  Iniciar sesión
                </button>
              </div>
            ) : libraryItems.length === 0 ? (
              <div className="text-center py-6 max-w-md mx-auto space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#28D6BF] mx-auto" />
                <h2 className="text-base font-extrabold">{user.displayName || user.email}</h2>
                <p className="text-xs text-neutral-600">
                  Aún no tienes guías digitales asociadas a tu cuenta. Cuando confirmes una compra aparecerán aquí automáticamente.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <h2 className="text-base font-extrabold">Mis Guías Adquiridas</h2>
                {libraryItems.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-xl bg-[#F7F4EE] border border-black/8 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-xs">{entry.guideTitle}</p>
                      <p className="text-[11px] text-neutral-500">Pedido: {entry.orderRef}</p>
                    </div>
                    <span className="text-[11px] font-bold text-[#8064C4]">Licencia activa</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
