import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wrench,
  ArrowLeft,
  ShieldCheck,
  Search,
  Send,
  CheckCircle2,
  Wifi,
  Laptop,
  Video,
  Cpu,
  Clock,
  AlertCircle,
  Copy,
  Check,
  MessageCircle,
  ChevronDown,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import { trackKbEvent } from '../utils/analytics.ts';

type SupportTab = 'servicios' | 'asistencia' | 'consultar' | 'planes';

interface TicketLookupResult {
  reference: string;
  clientName: string;
  serviceType: string;
  deviceInfo: string;
  priority: string;
  status: string;
  assignedTo: string;
  diagnosis: string;
  warrantyInfo: string;
  hoursLogged: number;
  createdAt: string;
  updatedAt: string;
}

const SUPPORT_SERVICES = [
  {
    id: 'SUP-REMOTO',
    icon: Laptop,
    title: 'Soporte técnico remoto',
    short: 'Resolución ágil de fallos de sistema, lentitud y errores críticos a distancia.',
    details: 'Diagnóstico transparente previo, sesión remota segura con supervisión del cliente e informe técnico en PDF.',
    rateStatus: 'Tarifa diferenciada según alcance · Consultar',
  },
  {
    id: 'SUP-DIAG',
    icon: Cpu,
    title: 'Diagnóstico de equipo y rendimiento',
    short: 'Evaluación integral de hardware, sistema operativo, almacenamiento y seguridad.',
    details: 'Identificamos cuellos de botella reales antes de proponer actualizaciones o reparaciones.',
    rateStatus: 'Evaluación individual · Consultar',
  },
  {
    id: 'SUP-SOFT',
    icon: ShieldCheck,
    title: 'Instalación de software autorizado',
    short: 'Puesta a punto limpia de herramientas oficiales de productividad y diseño.',
    details: 'Configuración correcta de licencias oficiales, respaldos y entorno listo para trabajar.',
    rateStatus: 'Según paquete de software · Consultar',
  },
  {
    id: 'SUP-REDES',
    icon: Wifi,
    title: 'Configuración de redes, módems y routers',
    short: 'Estabilidad Wi-Fi, seguridad de red local, impresoras y equipos en oficina o casa.',
    details: 'Optimización de canales, segmentación segura y verificación de velocidad efectiva.',
    rateStatus: 'Según complejidad de red · Consultar',
  },
  {
    id: 'SUP-EMERG',
    icon: Video,
    title: 'Emergencias por videollamada',
    short: 'Asistencia guiada en tiempo real ante bloqueos urgentes de trabajo.',
    details: 'Atención prioritaria paso a paso con técnico asignado y registro inmediato en ticket KB-SUP.',
    rateStatus: 'Atención prioritaria · Consultar',
  },
  {
    id: 'SUP-GARANTIA',
    icon: Clock,
    title: 'Garantías & Informes Técnicos',
    short: 'Trazabilidad completa de intervenciones, horas y cobertura de garantía.',
    details: 'Cada ticket cuenta con historial verificable e informe técnico descargable en PDF.',
    rateStatus: 'Incluido en intervenciones KB Soporte',
  },
];

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  recibido: { label: 'Recibido', color: 'bg-blue-100 text-blue-800' },
  diagnostico: { label: 'En diagnóstico', color: 'bg-amber-100 text-amber-800' },
  en_proceso: { label: 'En intervención', color: 'bg-[#28D6BF]/25 text-[#171717]' },
  esperando_cliente: { label: 'Esperando respuesta', color: 'bg-purple-100 text-purple-800' },
  resuelto: { label: 'Resuelto', color: 'bg-emerald-100 text-emerald-800' },
  cerrado: { label: 'Cerrado', color: 'bg-neutral-200 text-neutral-700' },
};

export const SupportPage: React.FC = () => {
  const { navigate, user, buildWhatsAppUrl, queryParams } = useApp();
  const [activeTab, setActiveTab] = useState<SupportTab>('servicios');
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);

  // Guest Ticket Form State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [serviceType, setServiceType] = useState(SUPPORT_SERVICES[0].title);
  const [deviceInfo, setDeviceInfo] = useState('');
  const [priority, setPriority] = useState<'baja' | 'media' | 'alta' | 'emergencia'>('media');
  const [description, setDescription] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<{
    reference: string;
    lookupCode: string;
    status: string;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Ticket Lookup State
  const [lookupRef, setLookupRef] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<TicketLookupResult | null>(null);

  useEffect(() => {
    const tab = queryParams.get('tab');
    if (tab === 'asistencia' || tab === 'consultar' || tab === 'planes' || tab === 'servicios') {
      setActiveTab(tab);
    }
  }, [queryParams]);

  const handleRequestSpecificService = (title: string) => {
    setServiceType(title);
    setActiveTab('asistencia');
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      const resp = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          serviceType,
          deviceInfo,
          priority,
          description,
          honeypot,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFormError(data.error || 'No se pudo registrar la solicitud.');
        setSubmitting(false);
        return;
      }

      if (user?.emailVerified) {
        try {
          await setDoc(doc(db, 'support_tickets', data.reference), {
            reference: data.reference,
            ownerUid: user.uid,
            clientName: clientName.trim(),
            clientEmail: clientEmail.trim() || user.email || '',
            clientPhone: clientPhone.trim(),
            serviceType,
            deviceInfo: deviceInfo.trim() || 'No especificado',
            description: description.trim(),
            priority,
            status: 'recibido',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Guest backend record already succeeded
        }
      }

      trackKbEvent('support_ticket_created', { serviceType, priority });
      setCreatedTicket({
        reference: data.reference,
        lookupCode: data.lookupCode,
        status: data.status,
      });
      setLookupRef(data.reference);
      setLookupCode(data.lookupCode);
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setDeviceInfo('');
      setDescription('');
    } catch {
      setFormError('No fue posible conectar con KB Soporte. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const resp = await fetch('/api/support/tickets/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: lookupRef.trim(),
          lookupCode: lookupCode.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setLookupError(data.error || 'No se encontró un ticket con esos datos.');
      } else {
        setLookupResult(data);
      }
    } catch {
      setLookupError('Error de conexión al consultar el ticket.');
    } finally {
      setLookupLoading(false);
    }
  };

  const copyReferenceBundle = () => {
    if (!createdTicket) return;
    navigator.clipboard?.writeText(
      `Ticket KB Soporte: ${createdTicket.reference} | Código: ${createdTicket.lookupCode}`
    );
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div className="pt-20 pb-16 min-h-screen bg-[#F7F4EE] text-[#171717]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Header */}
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
            <h1 className="font-display-kb text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#59636F]" />
              <span>KB Soporte Técnico</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('asistencia')}
            className="px-4 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Abrir ticket sin registro
          </button>
        </div>

        {/* Compact Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(
            [
              { id: 'servicios', label: 'Servicios & Garantías' },
              { id: 'asistencia', label: 'Solicitar Asistencia' },
              { id: 'consultar', label: 'Consultar Ticket' },
              { id: 'planes', label: 'Planes y Suscripciones' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activeTab === t.id
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-neutral-700 border-black/10 hover:border-[#59636F]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: COMPACT PROGRESSIVE-DISCLOSURE SUPPORT SERVICE CARDS */}
        {activeTab === 'servicios' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SUPPORT_SERVICES.map((svc) => {
                const Icon = svc.icon;
                const expanded = expandedServiceId === svc.id;
                return (
                  <div
                    key={svc.id}
                    className="bg-white rounded-2xl border border-black/8 hover:border-[#59636F] p-4 shadow-xs transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#59636F]/12 text-[#59636F] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-mono text-[10px] text-neutral-400">{svc.id}</span>
                      </div>
                      <h2 className="text-base font-extrabold text-[#171717] mb-1">{svc.title}</h2>
                      <p className="text-xs text-neutral-600 leading-relaxed">{svc.short}</p>

                      <AnimatePresence>
                        {expanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <p className="text-xs text-neutral-700 bg-[#F7F4EE] p-3 rounded-xl mt-3 leading-relaxed">
                              {svc.details}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="pt-3 mt-3 border-t border-black/6 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedServiceId(expanded ? null : svc.id)}
                        className="text-[11px] font-bold text-neutral-600 hover:text-[#171717] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{expanded ? 'Ocultar' : 'Detalles'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRequestSpecificService(svc.title)}
                        className="px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#28D6BF] hover:text-[#171717] text-white text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        Solicitar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-[#171717] text-white flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-[#28D6BF]">Transparencia en tarifas KB Soporte</p>
                <p className="text-neutral-300 mt-0.5">
                  No aplicamos precios genéricos repetidos entre servicios distintos. Cada intervención recibe diagnóstico y presupuesto diferenciado antes de ejecutarse.
                </p>
              </div>
              <a
                href={buildWhatsAppUrl('¡Hola KB Soporte! Quiero consultar la tarifa exacta para mi necesidad técnica.')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-[#28D6BF] text-[#171717] font-extrabold hover:bg-white transition-colors whitespace-nowrap"
              >
                Consultar tarifa exacta
              </a>
            </div>
          </div>
        )}

        {/* TAB 2: GUEST TICKET SUBMISSION */}
        {activeTab === 'asistencia' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-black/8 p-5 sm:p-7 shadow-xs">
              {createdTicket ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-6 h-6 text-[#28D6BF]" />
                    <div>
                      <p className="text-xs font-bold text-[#28D6BF]">Ticket Registrado</p>
                      <h2 className="text-lg font-extrabold">Guarda tu referencia KB-SUP</h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#171717] text-white">
                    <div>
                      <span className="text-[10px] text-neutral-400 block">Número de Ticket</span>
                      <strong className="font-mono text-lg text-[#28D6BF]">{createdTicket.reference}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-400 block">Código Privado</span>
                      <strong className="font-mono text-lg">{createdTicket.lookupCode}</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={copyReferenceBundle}
                      className="px-4 py-2 rounded-xl bg-[#F7F4EE] border border-black/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedRef ? 'Copiado' : 'Copiar referencia'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('consultar')}
                      className="px-4 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" /> Consultar ticket
                    </button>
                    <a
                      href={buildWhatsAppUrl(`¡Hola KB Soporte! Registré el ticket ${createdTicket.reference}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-[#28D6BF] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Avisar por WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Nombre completo *"
                      className="px-3.5 py-2.5 rounded-xl border border-black/15 text-xs focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="WhatsApp / Teléfono"
                      className="px-3.5 py-2.5 rounded-xl border border-black/15 text-xs focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="Correo electrónico"
                      className="px-3.5 py-2.5 rounded-xl border border-black/15 text-xs focus:outline-none focus:border-[#171717]"
                    />
                    <input
                      type="text"
                      value={deviceInfo}
                      onChange={(e) => setDeviceInfo(e.target.value)}
                      placeholder="Equipo / Sistema / Router"
                      className="px-3.5 py-2.5 rounded-xl border border-black/15 text-xs focus:outline-none focus:border-[#171717]"
                    />
                  </div>

                  {/* Visual Service Type Selector Buttons (No Dropdown) */}
                  <div>
                    <p className="text-[11px] font-bold text-neutral-500 mb-1.5">Tipo de asistencia *</p>
                    <div className="flex flex-wrap gap-1.5">
                      {SUPPORT_SERVICES.slice(0, 5).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setServiceType(s.title)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-all ${
                            serviceType === s.title
                              ? 'bg-[#171717] text-white border-[#171717]'
                              : 'bg-[#F7F4EE] text-neutral-700 border-black/10 hover:border-[#59636F]'
                          }`}
                        >
                          {s.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Visual Priority Buttons */}
                  <div>
                    <p className="text-[11px] font-bold text-neutral-500 mb-1.5">Prioridad</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'baja', label: 'Baja' },
                          { id: 'media', label: 'Media' },
                          { id: 'alta', label: 'Alta' },
                          { id: 'emergencia', label: 'Emergencia videollamada' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPriority(p.id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            priority === p.id
                              ? 'bg-[#28D6BF] text-[#171717] border-[#28D6BF]'
                              : 'bg-white text-neutral-600 border-black/10'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe brevemente el problema o síntoma *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs focus:outline-none focus:border-[#171717]"
                  />

                  {formError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Registrando...' : 'Generar ticket KB-SUP'}
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-4 bg-[#171717] text-white rounded-2xl p-5 space-y-3">
              <p className="text-xs font-bold text-[#28D6BF]">¿Bloqueo urgente?</p>
              <p className="text-xs text-neutral-300 leading-relaxed">
                También puedes coordinar una emergencia técnica por videollamada directamente en nuestro WhatsApp oficial.
              </p>
              <a
                href={buildWhatsAppUrl('¡Hola KB Soporte Técnico! Necesito asistencia técnica urgente.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-[#28D6BF] text-[#171717] text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Atención por WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* TAB 3: TICKET LOOKUP */}
        {activeTab === 'consultar' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-black/8 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold">Consultar Estado de Ticket</h2>
            <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                required
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                placeholder="KB-SUP-2026-XXXXXX"
                className="sm:col-span-5 px-3.5 py-2.5 rounded-xl border border-black/15 text-xs font-mono uppercase"
              />
              <input
                type="text"
                required
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Código privado"
                className="sm:col-span-4 px-3.5 py-2.5 rounded-xl border border-black/15 text-xs font-mono uppercase"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="sm:col-span-3 py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer"
              >
                {lookupLoading ? 'Buscando...' : 'Consultar'}
              </button>
            </form>

            {lookupError && <p className="text-xs text-red-600 font-semibold">{lookupError}</p>}

            {lookupResult && (
              <div className="p-4 rounded-xl bg-[#F7F4EE] border border-black/10 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="font-mono">{lookupResult.reference}</strong>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      STATUS_LABELS[lookupResult.status]?.color || 'bg-neutral-200'
                    }`}
                  >
                    {STATUS_LABELS[lookupResult.status]?.label || lookupResult.status}
                  </span>
                </div>
                <p><strong>Cliente:</strong> {lookupResult.clientName} · <strong>Responsable:</strong> {lookupResult.assignedTo}</p>
                <p><strong>Diagnóstico:</strong> {lookupResult.diagnosis}</p>
                <p><strong>Garantía:</strong> {lookupResult.warrantyInfo}</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PLANS & SUBSCRIPTIONS */}
        {activeTab === 'planes' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                name: 'Asistencia Puntual',
                scope: 'Incidencia individual, instalación autorizada o configuración puntual.',
                items: ['Diagnóstico claro previo', 'Ticket KB-SUP e informe PDF', 'Garantía por intervención'],
              },
              {
                name: 'Mantenimiento Preventivo',
                scope: 'Suscripción periódica para emprendedores y oficinas que buscan estabilidad continua.',
                items: ['Revisión lógica y copias de seguridad', 'Prioridad en cola de tickets', 'Seguimiento mensual'],
              },
              {
                name: 'Continuidad Empresa',
                scope: 'Cobertura multi-equipo, redes y herramientas digitales corporativas.',
                items: ['Control de horas y garantías', 'Soporte de red y puestos', 'Canal directo con ingeniería KB'],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className="bg-white rounded-2xl border border-black/8 p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <h3 className="text-base font-extrabold mb-1">{plan.name}</h3>
                  <p className="text-xs text-neutral-600 mb-3">{plan.scope}</p>
                  <ul className="space-y-1.5">
                    {plan.items.map((it) => (
                      <li key={it} className="flex items-start gap-2 text-xs text-neutral-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#28D6BF] shrink-0 mt-0.5" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={buildWhatsAppUrl(`¡Hola KB Soporte! Quiero consultar tarifas del plan "${plan.name}".`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold text-center hover:bg-[#28D6BF] hover:text-[#171717] transition-colors"
                >
                  Solicitar tarifa oficial
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
