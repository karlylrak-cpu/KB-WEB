import React, { useState, useEffect, useMemo } from 'react';
import {
  Star,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  MessageSquarePlus,
  X,
  ArrowUpRight,
  Send,
  BadgeCheck,
} from 'lucide-react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import { SERVICE_CATEGORIES } from '../data/agencyData.ts';

export interface ExperienceReviewDoc {
  id: string;
  authorUid: string;
  authorName: string;
  authorPhotoUrl?: string;
  company?: string;
  area: 'web' | 'software' | 'marketing' | 'soporte' | 'personalizados' | 'formacion';
  relatedProjectSlug?: string;
  relatedProjectTitle?: string;
  comment: string;
  rating: number;
  verificationType: 'identity_confirmed' | 'verified_client' | 'google_official';
  verificationRef?: string;
  status: 'pending' | 'published' | 'flagged';
  kbReply?: string;
  kbReplyAuthor?: string;
  createdAt?: { toDate?: () => Date };
}

const SHOWCASE_EXPERIENCE_TILES = [
  {
    id: 'tile-web',
    area: 'web',
    label: 'KB Web Showroom',
    title: 'Arquitectura Web & Comercio Electrónico',
    description: 'Sitios corporativos, catálogos interactivos y plataformas desarrolladas por el equipo Full Stack de KB.',
    image: '/src/assets/images/portfolio_ecommerce_app_1791837821275.jpg',
    to: '/portafolio-web',
  },
  {
    id: 'tile-creative',
    area: 'marketing',
    label: 'KB Creative Gallery',
    title: 'Identidad Visual & Dirección Creativa',
    description: 'Sistemas gráficos, paletas cromáticas, manuales de marca y piezas digitales coherentes.',
    image: '/src/assets/images/case_study_branding_1791738090225.jpg',
    to: '/portafolio-creativo',
  },
  {
    id: 'tile-tech',
    area: 'software',
    label: 'KB Tech Lab',
    title: 'Software, CRM & Automatizaciones',
    description: 'Integraciones reales, KB Soporte, Consultor del Clima y flujos empresariales a medida.',
    image: '/src/assets/images/portfolio_saas_crm_1791837870570.jpg',
    to: '/portafolio-tecnologico',
  },
  {
    id: 'tile-personalizados',
    area: 'personalizados',
    label: 'KB Personalizados',
    title: 'Artículos Personalizados & Marca Propia',
    description: 'Termos térmicos, bisutería y packs mayoristas preparados en nuestro taller propio.',
    image: '/src/assets/images/portfolio_cups_bottles_1791837879499.jpg',
    to: '/catalogo',
  },
];

export const TestimonialsSection: React.FC = () => {
  const { user, signInWithGoogle, navigate, siteSettings, queryParams } = useApp();
  const [reviews, setReviews] = useState<ExperienceReviewDoc[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Review Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [area, setArea] = useState<ExperienceReviewDoc['area']>('web');
  const [company, setCompany] = useState('');
  const [relatedProjectTitle, setRelatedProjectTitle] = useState('');
  const [comment, setComment] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [inviteStatus, setInviteStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [sharePhoto, setSharePhoto] = useState(true);
  const [consentPublished, setConsentPublished] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Auto-detect private review invite code in URL (?valorar=CODE)
  useEffect(() => {
    const codeFromUrl = queryParams.get('valorar');
    if (codeFromUrl) {
      setInviteCode(codeFromUrl);
      setModalOpen(true);
    }
  }, [queryParams]);

  // Listen to REAL published reviews in Firestore (zero fabricated reviews)
  useEffect(() => {
    const q = query(collection(db, 'experience_reviews'), where('status', '==', 'published'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ExperienceReviewDoc, 'id'>),
        }));
        setReviews(list);
      },
      (err) => {
        console.warn('Experience reviews listener warning:', err.message);
      }
    );
    return () => unsub();
  }, []);

  // Validate optional private client invitation code
  const handleVerifyInvite = async () => {
    const cleaned = inviteCode.trim();
    if (!cleaned) {
      setInviteStatus('idle');
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'review_invites', cleaned));
      if (snap.exists() && snap.data().used === false) {
        const d = snap.data();
        setInviteStatus('valid');
        if (d.area) setArea(d.area);
        if (d.projectTitle) setRelatedProjectTitle(String(d.projectTitle));
      } else {
        setInviteStatus('invalid');
      }
    } catch {
      setInviteStatus('invalid');
    }
  };

  const filteredReviews = useMemo(() => {
    if (selectedArea === 'all') return reviews;
    return reviews.filter((r) => r.area === selectedArea);
  }, [reviews, selectedArea]);

  // Strictly real average calculated ONLY from real published reviews
  const realAverageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (honeypot.trim().length > 0) return;

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) {
        setSubmitError('Necesitas identificarte con Google para enviar tu valoración real.');
        return;
      }
    }

    if (comment.trim().length < 10) {
      setSubmitError('Cuéntanos un poco más sobre tu experiencia (mínimo 10 caracteres).');
      return;
    }

    if (!consentPublished) {
      setSubmitError('Debes autorizar la publicación de tu valoración antes de enviarla.');
      return;
    }

    setSubmitting(true);
    try {
      const isVerifiedInvite = inviteStatus === 'valid' && inviteCode.trim().length > 0;
      const payload: Record<string, unknown> = {
        authorUid: activeUser.uid,
        authorName: (activeUser.displayName || 'Cliente KB').slice(0, 80),
        area,
        comment: comment.trim().slice(0, 1000),
        rating: Math.min(5, Math.max(1, rating)),
        verificationType: isVerifiedInvite ? 'verified_client' : 'identity_confirmed',
        consentPublished: true,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (sharePhoto && activeUser.photoURL) {
        payload.authorPhotoUrl = activeUser.photoURL.slice(0, 300);
      }
      if (company.trim()) {
        payload.company = company.trim().slice(0, 100);
      }
      if (relatedProjectTitle.trim()) {
        payload.relatedProjectTitle = relatedProjectTitle.trim().slice(0, 140);
      }
      if (isVerifiedInvite) {
        payload.verificationRef = inviteCode.trim().slice(0, 64);
      }

      await addDoc(collection(db, 'experience_reviews'), payload);
      setSubmitSuccess(
        '¡Gracias por compartir tu experiencia! Tu valoración se recibió correctamente y pasará por moderación anti-spam antes de publicarse en KB Experiences.'
      );
      setComment('');
      setCompany('');
      setRelatedProjectTitle('');
      setInviteCode('');
      setInviteStatus('idle');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'experience_reviews');
      } catch {
        setSubmitError('No se pudo guardar la valoración. Verifica tu sesión e inténtalo nuevamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderVerificationLabel = (type: ExperienceReviewDoc['verificationType']) => {
    if (type === 'verified_client') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#171717]">
          <BadgeCheck className="w-3.5 h-3.5 text-[#28D6BF]" />
          <span>Cliente verificado</span>
        </span>
      );
    }
    if (type === 'google_official') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-700">
          <ShieldCheck className="w-3.5 h-3.5 text-[#4285F4]" />
          <span>Reseña oficial de Google</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-600">
        <CheckCircle2 className="w-3.5 h-3.5 text-neutral-500" />
        <span>Identidad confirmada</span>
      </span>
    );
  };

  return (
    <section id="testimonios" className="py-20 md:py-28 border-b border-[#E9EAEC] bg-[#F7F4EE]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header: KB Experiences */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-wider text-[#171717] mb-2">
              KB Experiences
              <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
              <span className="text-neutral-500 font-medium normal-case">
                Valoraciones y proyectos verificables
              </span>
            </div>
            <h2 className="font-display-kb text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#171717] [text-wrap:balance] leading-tight">
              Proyectos reales. Personas reales. Experiencias que nos hacen crecer.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSubmitSuccess(null);
                setSubmitError(null);
                setModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#28D6BF] hover:bg-[#20BEA8] text-[#171717] text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Compartir mi experiencia</span>
            </button>

            {siteSettings.googleReviewsUrl ? (
              <a
                href={siteSettings.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-neutral-50 border border-[#E9EAEC] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>Ficha oficial en Google</span>
                <ExternalLink className="w-3.5 h-3.5 text-neutral-500" />
              </a>
            ) : (
              <span className="text-[11px] text-neutral-500 px-2">
                Enlace de Google Reviews configurable en KB Control Center
              </span>
            )}
          </div>
        </div>

        {/* Real Rating Summary Bar + Area Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-9 border-b border-[#E9EAEC]">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setSelectedArea('all')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                selectedArea === 'all'
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-neutral-600 border-[#E9EAEC] hover:text-[#171717]'
              }`}
            >
              Todo el Mural
            </button>
            {SERVICE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedArea(cat.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  selectedArea === cat.id
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-white text-neutral-600 border-[#E9EAEC] hover:text-[#171717]'
                }`}
              >
                {cat.shortName}
              </button>
            ))}
          </div>

          {/* Real Live Rating Indicator (Strictly from real published reviews) */}
          <div className="flex items-center gap-2 text-xs text-neutral-600 shrink-0">
            {realAverageRating ? (
              <>
                <div className="flex items-center gap-0.5 text-amber-500">
                  <Star className="w-4 h-4 fill-amber-500" />
                </div>
                <span className="font-mono font-bold text-[#171717] tabular-nums">
                  {realAverageRating} / 5
                </span>
                <span aria-hidden="true">·</span>
                <span>{reviews.length} {reviews.length === 1 ? 'valoración real' : 'valoraciones reales'}</span>
              </>
            ) : (
              <span className="text-neutral-500">
                Puntuación media activa al publicarse la primera valoración real
              </span>
            )}
          </div>
        </div>

        {/* Interactive Editorial Bento Mural: Real Projects + Real Client Experiences */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Editorial Project Highlight Tiles */}
          {SHOWCASE_EXPERIENCE_TILES.filter(
            (tile) => selectedArea === 'all' || tile.area === selectedArea
          ).map((tile, idx) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => navigate(tile.to)}
              className={`group relative rounded-3xl overflow-hidden border border-[#E9EAEC] bg-white text-left hover:border-[#28D6BF] hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5'
              } min-h-[240px]`}
            >
              <img
                src={tile.image}
                alt={tile.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15"
              />

              <div className="relative z-10 p-6 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#28D6BF]">
                  {tile.label}
                </span>
                <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm text-white flex items-center justify-center group-hover:bg-[#28D6BF] group-hover:text-[#171717] transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 p-6 pt-12">
                <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                  {tile.title}
                </h3>
                <p className="text-xs text-white/80 mt-1.5 leading-relaxed max-w-md">
                  {tile.description}
                </p>
              </div>
            </button>
          ))}

          {/* Published Real Client Reviews */}
          {filteredReviews.length > 0 ? (
            filteredReviews.map((review) => (
              <article
                key={review.id}
                className="md:col-span-6 p-6 sm:p-7 bg-white rounded-3xl border border-[#E9EAEC] hover:border-[#28D6BF] transition-all flex flex-col justify-between gap-5 shadow-2xs"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E9EAEC]">
                    {renderVerificationLabel(review.verificationType)}
                    <div className="flex items-center gap-0.5" aria-label={`Puntuación ${review.rating} de 5`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-neutral-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {review.relatedProjectTitle && (
                    <p className="text-[11px] font-semibold text-neutral-500">
                      Proyecto relacionado: <span className="text-[#171717]">{review.relatedProjectTitle}</span>
                    </p>
                  )}

                  <p className="text-sm text-neutral-800 leading-relaxed">
                    “{review.comment}”
                  </p>

                  {review.kbReply && (
                    <div className="p-3.5 rounded-2xl bg-[#F7F4EE] border border-[#E9EAEC] text-xs space-y-1">
                      <span className="font-bold text-[#171717] block">
                        Respuesta oficial de KB Taller Creativo
                        {review.kbReplyAuthor ? ` · ${review.kbReplyAuthor}` : ''}
                      </span>
                      <p className="text-neutral-600 leading-relaxed">{review.kbReply}</p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E9EAEC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {review.authorPhotoUrl ? (
                      <img
                        src={review.authorPhotoUrl}
                        alt={review.authorName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#171717] text-[#28D6BF] flex items-center justify-center text-xs font-bold shrink-0">
                        {review.authorName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#171717] truncate">{review.authorName}</p>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {review.company || 'Experiencia KB'}
                      </p>
                    </div>
                  </div>
                  {review.createdAt?.toDate && (
                    <span className="text-[11px] text-neutral-400 font-mono shrink-0">
                      {review.createdAt.toDate().toLocaleDateString('es-ES')}
                    </span>
                  )}
                </div>
              </article>
            ))
          ) : (
            /* Elegant Honest Empty-State Invitation (Zero Fabricated Testimonials!) */
            <div className="md:col-span-12 p-7 sm:p-9 rounded-3xl bg-white border border-[#E9EAEC] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-bold text-[#20BEA8] uppercase tracking-wider">
                  100% Experiencias Auténticas · Cero Reseñas Ficticias
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#171717] tracking-tight">
                  ¿Has trabajado con KB Taller Creativo o estrenado uno de nuestros productos?
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Creemos en la confianza real. Este espacio está reservado exclusivamente para opiniones verificables de clientes reales, con identificación por Google o código privado de proyecto.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitSuccess(null);
                  setSubmitError(null);
                  setModalOpen(true);
                }}
                className="px-5 py-3 rounded-xl bg-[#171717] hover:bg-black text-[#28D6BF] text-xs font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer shadow-sm"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Escribir la primera valoración</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Real Review Submission Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-label="Compartir experiencia KB"
        >
          <div className="bg-white rounded-3xl border border-[#E9EAEC] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-5 bg-[#171717] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-[#28D6BF] uppercase tracking-wider">
                  KB Experiences
                </p>
                <h3 className="text-lg font-extrabold">Comparte tu experiencia real</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 cursor-pointer"
                aria-label="Cerrar formulario"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
              {/* Honeypot anti-spam hidden field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {/* Auth Status Strip */}
              <div className="p-3.5 rounded-2xl bg-[#F7F4EE] border border-[#E9EAEC] flex items-center justify-between gap-3">
                {user ? (
                  <div className="flex items-center gap-2.5 min-w-0">
                    {user.photoURL && (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Usuario'}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#171717] truncate">{user.displayName}</p>
                      <p className="text-[11px] text-neutral-500">
                        Identidad confirmada con Google · Tu email nunca se publica
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full gap-3">
                    <span className="text-xs text-neutral-600">
                      Identifícate con Google (sin crear contraseña)
                    </span>
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      className="px-3 py-1.5 rounded-lg bg-[#171717] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Usar Google
                    </button>
                  </div>
                )}
              </div>

              {/* Interactive 1-5 Star Selector */}
              <div>
                <span className="block text-xs font-bold text-[#171717] mb-1.5">Tu puntuación</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                      aria-label={`${star} estrellas`}
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= (hoverRating || rating)
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-neutral-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-mono font-bold text-[#171717]">
                    {rating} / 5
                  </span>
                </div>
              </div>

              {/* Area & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-area" className="block text-xs font-bold text-[#171717] mb-1">
                    Área KB
                  </label>
                  <select
                    id="rev-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value as ExperienceReviewDoc['area'])}
                    className="w-full px-3 py-2 rounded-xl border border-[#E9EAEC] text-xs bg-white"
                  >
                    <option value="web">KB Web & Ecommerce</option>
                    <option value="software">KB Software & Automatización</option>
                    <option value="marketing">KB Marketing & Diseño</option>
                    <option value="soporte">KB Soporte Técnico</option>
                    <option value="personalizados">KB Personalizados</option>
                    <option value="formacion">KB Talleres & Formación</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="rev-company" className="block text-xs font-bold text-[#171717] mb-1">
                    Empresa o marca (opcional)
                  </label>
                  <input
                    id="rev-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Nombre de tu marca"
                    className="w-full px-3 py-2 rounded-xl border border-[#E9EAEC] text-xs"
                  />
                </div>
              </div>

              {/* Project & Optional Private Client Verification Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rev-project" className="block text-xs font-bold text-[#171717] mb-1">
                    Proyecto o pedido (opcional)
                  </label>
                  <input
                    id="rev-project"
                    type="text"
                    value={relatedProjectTitle}
                    onChange={(e) => setRelatedProjectTitle(e.target.value)}
                    placeholder="Ej.: Identidad visual, Web, Pack Start..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E9EAEC] text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="rev-code" className="block text-xs font-bold text-[#171717] mb-1">
                    Código de invitación cliente (opcional)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="rev-code"
                      type="text"
                      value={inviteCode}
                      onChange={(e) => {
                        setInviteCode(e.target.value);
                        setInviteStatus('idle');
                      }}
                      placeholder="Código privado"
                      className="flex-1 px-3 py-2 rounded-xl border border-[#E9EAEC] text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyInvite}
                      className="px-2.5 py-2 rounded-xl bg-[#F7F4EE] border border-[#E9EAEC] text-[11px] font-bold hover:border-[#28D6BF] cursor-pointer"
                    >
                      Validar
                    </button>
                  </div>
                  {inviteStatus === 'valid' && (
                    <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
                      Código válido · Se marcará como Cliente verificado
                    </span>
                  )}
                  {inviteStatus === 'invalid' && (
                    <span className="text-[11px] text-amber-600 mt-1 block">
                      Código no encontrado; puedes publicar con Identidad confirmada.
                    </span>
                  )}
                </div>
              </div>

              {/* Experience Text */}
              <div>
                <label htmlFor="rev-comment" className="block text-xs font-bold text-[#171717] mb-1">
                  Cuéntanos tu experiencia
                </label>
                <textarea
                  id="rev-comment"
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="¿Cómo fue el proceso, el trato y el resultado obtenido con KB Taller Creativo?"
                  className="w-full p-3 rounded-xl border border-[#E9EAEC] text-xs focus:outline-none focus:border-[#28D6BF]"
                />
              </div>

              {/* Explicit Permissions */}
              <div className="space-y-2 text-xs text-neutral-600">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sharePhoto}
                    onChange={(e) => setSharePhoto(e.target.checked)}
                    className="accent-[#28D6BF]"
                  />
                  <span>Mostrar mi fotografía de perfil de Google junto a mi nombre</span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentPublished}
                    onChange={(e) => setConsentPublished(e.target.checked)}
                    className="mt-0.5 accent-[#28D6BF]"
                  />
                  <span>
                    Autorizo a KB Taller Creativo a publicar mi nombre, valoración y comentario en KB Experiences (mi correo nunca será visible).
                  </span>
                </label>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {submitSuccess}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-[#171717] cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#28D6BF] hover:bg-[#20BEA8] text-[#171717] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Enviando...' : 'Publicar experiencia'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
