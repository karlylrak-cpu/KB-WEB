import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Package,
  Lock,
  Layers,
  Star,
  BookOpen,
  Wrench,
  Users,
  Settings,
  ArrowLeft,
  Save,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Copy,
  Check,
  RefreshCw,
  LogIn,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp, StaffRole } from '../context/AppContext.tsx';
import { downloadTechnicalReportPdf } from '../utils/pdfGenerator.ts';

type AdminTab =
  | 'campaigns'
  | 'catalog'
  | 'finance'
  | 'portfolios'
  | 'experiences'
  | 'guides'
  | 'tickets'
  | 'users'
  | 'settings';

interface FinanceEvalItem {
  sku: string;
  name: string;
  collection: string;
  supplierCode: string;
  totalCostEsEur: number;
  totalCostVeUsd: number;
  proposedEsWholesaleEur: number;
  proposedVeWholesaleUsd: number;
  netProfitEsEur: number;
  marginEsPct: number;
  netProfitVeUsd: number;
  marginVePct: number;
  minNetMarginFloorPct: number;
  maxAllowedReductionEur: number;
  approved: boolean;
  reasons: string[];
}

interface GuestTicketRow {
  reference: string;
  clientName: string;
  clientContactMasked?: string;
  serviceType: string;
  deviceInfo: string;
  description: string;
  priority: 'baja' | 'media' | 'alta' | 'emergencia';
  status: 'recibido' | 'diagnostico' | 'en_proceso' | 'esperando_cliente' | 'resuelto' | 'cerrado';
  assignedTo: string;
  diagnosis: string;
  warrantyInfo: string;
  hoursLogged: number;
  createdAt: string;
  updatedAt: string;
  source: 'guest_api' | 'firestore';
}

interface ReviewRow {
  id: string;
  authorName: string;
  company?: string;
  area: string;
  comment: string;
  rating: number;
  verificationType: string;
  status: 'pending' | 'published' | 'flagged';
  kbReply?: string;
  kbReplyAuthor?: string;
  rawData: Record<string, unknown>;
}

interface PaymentProviderStatus {
  id: string;
  name: string;
  configured: boolean;
  sandboxAvailable: boolean;
  liveChargesEnabled: boolean;
  description: string;
}

interface SupportRatesAudit {
  auditedAt: string;
  status: string;
  summary: string;
  discrepanciesChecked: Array<{ serviceId: string; label: string; action: string }>;
  nextStep: string;
}

const ALL_MODULES = [
  { key: 'campaigns', label: 'Campañas', icon: Sparkles },
  { key: 'catalog', label: 'Catálogo', icon: Package },
  { key: 'finance', label: 'Finanzas Privadas', icon: Lock },
  { key: 'portfolios', label: 'Portafolios', icon: Layers },
  { key: 'experiences', label: 'KB Experiences', icon: Star },
  { key: 'guides', label: 'Guías Digitales', icon: BookOpen },
  { key: 'tickets', label: 'KB Soporte', icon: Wrench },
  { key: 'users', label: 'Equipo & Roles', icon: Users },
  { key: 'settings', label: 'WhatsApp & SEO', icon: Settings },
] as const;

export const AdminControlCenter: React.FC<{ initialMode?: 'admin' | 'tech_panel' }> = ({
  initialMode = 'admin',
}) => {
  const {
    user,
    authLoading,
    staffProfile,
    isSuperAdmin,
    isStaff,
    canAccessModule,
    setAuthModalOpen,
    getIdToken,
    siteSettings,
    navigate,
    buildWhatsAppUrl,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>(
    initialMode === 'tech_panel' ? 'tickets' : 'campaigns'
  );
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // --- 1. Campaigns & Site Settings State ---
  const [christmasEnabled, setChristmasEnabled] = useState(siteSettings.christmasEnabled);
  const [christmasHeadline, setChristmasHeadline] = useState(siteSettings.christmasHeadline);
  const [christmasSubheadline, setChristmasSubheadline] = useState(siteSettings.christmasSubheadline);
  const [whatsappRaw, setWhatsappRaw] = useState(siteSettings.whatsappPhoneRaw);
  const [whatsappFormatted, setWhatsappFormatted] = useState(siteSettings.whatsappPhoneFormatted);
  const [googleReviewsUrl, setGoogleReviewsUrl] = useState(siteSettings.googleReviewsUrl);
  const [instagramUrl, setInstagramUrl] = useState(siteSettings.instagramUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(siteSettings.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(siteSettings.githubUrl);
  const [ga4Id, setGa4Id] = useState(siteSettings.ga4Id);
  const [gscVerification, setGscVerification] = useState(siteSettings.gscVerification);

  useEffect(() => {
    setChristmasEnabled(siteSettings.christmasEnabled);
    setChristmasHeadline(siteSettings.christmasHeadline);
    setChristmasSubheadline(siteSettings.christmasSubheadline);
    setWhatsappRaw(siteSettings.whatsappPhoneRaw);
    setWhatsappFormatted(siteSettings.whatsappPhoneFormatted);
    setGoogleReviewsUrl(siteSettings.googleReviewsUrl);
    setInstagramUrl(siteSettings.instagramUrl);
    setLinkedinUrl(siteSettings.linkedinUrl);
    setGithubUrl(siteSettings.githubUrl);
    setGa4Id(siteSettings.ga4Id);
    setGscVerification(siteSettings.gscVerification);
  }, [siteSettings]);

  const saveGlobalSettings = async () => {
    try {
      await setDoc(doc(db, 'site_settings', 'global'), {
        key: 'global',
        christmasEnabled,
        christmasHeadline: christmasHeadline.trim().slice(0, 140),
        christmasSubheadline: christmasSubheadline.trim().slice(0, 200),
        whatsappPhoneRaw: whatsappRaw.replace(/[^\d]/g, '').slice(0, 24),
        whatsappPhoneFormatted: whatsappFormatted.trim().slice(0, 32),
        googleReviewsUrl: googleReviewsUrl.trim().slice(0, 300),
        instagramUrl: instagramUrl.trim().slice(0, 200),
        linkedinUrl: linkedinUrl.trim().slice(0, 200),
        githubUrl: githubUrl.trim().slice(0, 200),
        ga4Id: ga4Id.trim().slice(0, 40),
        gscVerification: gscVerification.trim().slice(0, 120),
        updatedAt: serverTimestamp(),
      });
      notify('ok', 'Configuración global guardada y aplicada en vivo.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error al guardar configuración.');
    }
  };

  // --- 2. Private Finance Engine (Server-Only, Super Admin Only) ---
  const [financeItems, setFinanceItems] = useState<FinanceEvalItem[]>([]);
  const [financeLoading, setFinanceLoading] = useState(false);
  const [selectedSku, setSelectedSku] = useState('');
  const [proposedEs, setProposedEs] = useState('');
  const [proposedVe, setProposedVe] = useState('');
  const [simResult, setSimResult] = useState<FinanceEvalItem | null>(null);

  const loadFinanceOverview = useCallback(async () => {
    if (!isSuperAdmin) return;
    setFinanceLoading(true);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/admin/finance/overview', {
        headers: { Authorization: `Bearer ${token || ''}` },
      });
      const data = await resp.json();
      if (resp.ok && Array.isArray(data.items)) {
        setFinanceItems(data.items);
        if (!selectedSku && data.items[0]) {
          setSelectedSku(data.items[0].sku);
          setProposedEs(String(data.items[0].proposedEsWholesaleEur));
          setProposedVe(String(data.items[0].proposedVeWholesaleUsd));
        }
      }
    } catch {
      notify('err', 'No se pudo cargar el motor financiero privado.');
    } finally {
      setFinanceLoading(false);
    }
  }, [isSuperAdmin, getIdToken, selectedSku]);

  const runFinanceValidation = async (applyUpdate: boolean) => {
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/admin/finance/validate-price', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
        body: JSON.stringify({
          sku: selectedSku,
          proposedEsWholesaleEur: Number(proposedEs),
          proposedVeWholesaleUsd: Number(proposedVe),
          applyUpdate,
        }),
      });
      const data = await resp.json();
      if (data.evaluation) setSimResult(data.evaluation);
      if (!resp.ok) {
        notify('err', data.error || 'Tarifa rechazada por validación financiera.');
      } else if (applyUpdate) {
        notify('ok', 'Tarifa mayorista validada y actualizada en servidor sin pérdidas.');
        void loadFinanceOverview();
      } else {
        notify('ok', 'Simulación financiera ejecutada en servidor.');
      }
    } catch {
      notify('err', 'Error al conectar con el motor financiero.');
    }
  };

  // --- 3. Catalog CMS (Firestore catalog_products) ---
  const [prodSku, setProdSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCollection, setProdCollection] = useState<'thermal' | 'jewelry' | 'start_business'>('thermal');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPriceEsInd, setProdPriceEsInd] = useState('22');
  const [prodPriceEsWh, setProdPriceEsWh] = useState('13.5');
  const [prodPriceVeWh, setProdPriceVeWh] = useState('14.5');
  const [prodStatus, setProdStatus] = useState<'draft' | 'published'>('draft');

  const handleSaveCatalogProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSku = prodSku.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanSku) return notify('err', 'Indica un SKU válido (letras, números y guiones).');
    try {
      await setDoc(doc(db, 'catalog_products', cleanSku), {
        sku: cleanSku,
        name: prodName.trim(),
        collection: prodCollection,
        description: prodDesc.trim(),
        status: prodStatus,
        christmasFeatured: true,
        priceEsIndividualEur: Number(prodPriceEsInd) || 0,
        priceEsWholesaleEur: Number(prodPriceEsWh) || 0,
        priceVeWholesaleUsd: Number(prodPriceVeWh) || 0,
        minWholesaleQty: prodCollection === 'start_business' ? 1 : 24,
        unitLabel: prodCollection === 'jewelry' ? 'pieza' : 'unidad',
        variants: ['Estándar KB', 'Personalizado'],
        updatedAt: serverTimestamp(),
      });
      notify('ok', `Producto ${cleanSku} guardado (${prodStatus}).`);
      setProdSku('');
      setProdName('');
      setProdDesc('');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando producto.');
    }
  };

  // --- 4. Portfolios CMS (Firestore portfolio_entries) ---
  const [pfSlug, setPfSlug] = useState('');
  const [pfArea, setPfArea] = useState<'creative' | 'web' | 'tech'>('creative');
  const [pfTitle, setPfTitle] = useState('');
  const [pfClient, setPfClient] = useState('');
  const [pfDesc, setPfDesc] = useState('');
  const [pfLiveUrl, setPfLiveUrl] = useState('');
  const [pfStatus, setPfStatus] = useState<'draft' | 'published'>('published');

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = pfSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!slug) return notify('err', 'Indica un slug válido.');
    try {
      await setDoc(doc(db, 'portfolio_entries', slug), {
        slug,
        area: pfArea,
        title: pfTitle.trim(),
        clientName: pfClient.trim() || 'Cliente KB',
        projectType: pfArea === 'creative' ? 'Identidad Visual' : pfArea === 'web' ? 'Desarrollo Web' : 'Plataforma Tech',
        description: pfDesc.trim(),
        ...(pfLiveUrl.trim().startsWith('http') ? { liveUrl: pfLiveUrl.trim() } : {}),
        palette: ['#171717', '#28D6BF', '#D74778'],
        technologies: ['React', 'TypeScript'],
        features: ['Proyecto real verificado por KB Taller Creativo'],
        status: pfStatus,
        updatedAt: serverTimestamp(),
      });
      notify('ok', `Proyecto "${pfTitle}" guardado en ${pfArea.toUpperCase()}.`);
      setPfSlug('');
      setPfTitle('');
      setPfClient('');
      setPfDesc('');
      setPfLiveUrl('');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando proyecto.');
    }
  };

  // --- 5. KB Experiences Moderation & Invite Generator ---
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [inviteProject, setInviteProject] = useState('');
  const [inviteClient, setInviteClient] = useState('');
  const [inviteArea, setInviteArea] = useState<'web' | 'software' | 'marketing' | 'soporte' | 'personalizados' | 'formacion'>('web');
  const [generatedInviteCode, setGeneratedInviteCode] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const handleModerateReview = async (rev: ReviewRow, nextStatus: 'published' | 'pending' | 'flagged') => {
    try {
      const replyText = (replyDrafts[rev.id] ?? rev.kbReply ?? '').trim();
      const payload: Record<string, unknown> = {
        ...rev.rawData,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (replyText) {
        payload.kbReply = replyText;
        payload.kbReplyAuthor = staffProfile?.name || 'KB Taller Creativo';
      }
      await updateDoc(doc(db, 'experience_reviews', rev.id), payload);
      notify('ok', `Experiencia actualizada (${nextStatus}).`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error moderando reseña.');
    }
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteProject.trim()) return;
    const code = `KB-INV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    try {
      await setDoc(doc(db, 'review_invites', code), {
        code,
        area: inviteArea,
        projectTitle: inviteProject.trim(),
        clientLabel: inviteClient.trim() || 'Cliente verificado',
        used: false,
        createdAt: serverTimestamp(),
      });
      setGeneratedInviteCode(code);
      setInviteProject('');
      setInviteClient('');
      notify('ok', `Código de invitación privada creado: ${code}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo crear la invitación.');
    }
  };

  // --- 6. Learning Guides CMS ---
  const [gSlug, setGSlug] = useState('');
  const [gTitle, setGTitle] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gCategory, setGCategory] = useState('Branding & Diseño');
  const [gLevel, setGLevel] = useState<'Inicial' | 'Intermedio' | 'Avanzado'>('Inicial');
  const [gPrice, setGPrice] = useState('19');
  const [gCurrency, setGCurrency] = useState<'EUR' | 'USD'>('EUR');
  const [gStatus, setGStatus] = useState<'draft' | 'published'>('draft');

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = gSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!slug) return notify('err', 'Indica un slug válido.');
    try {
      await setDoc(doc(db, 'learning_guides', slug), {
        slug,
        title: gTitle.trim(),
        description: gDesc.trim(),
        category: gCategory.trim(),
        author: staffProfile?.name || 'KB Taller Creativo',
        level: gLevel,
        price: Number(gPrice) || 0,
        currency: gCurrency,
        version: '1.0',
        pageCount: 24,
        samplePagesCount: 2,
        license: 'Licencia de uso personal',
        status: gStatus,
        updatedAt: serverTimestamp(),
      });
      notify('ok', `Guía "${gTitle}" guardada (${gStatus}).`);
      setGSlug('');
      setGTitle('');
      setGDesc('');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando guía.');
    }
  };

  // --- 7. KB Soporte Tickets, Rates Audit & Modular Payment Providers ---
  const [tickets, setTickets] = useState<GuestTicketRow[]>([]);
  const [paymentProviders, setPaymentProviders] = useState<PaymentProviderStatus[]>([]);
  const [ratesAudit, setRatesAudit] = useState<SupportRatesAudit | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<GuestTicketRow | null>(null);
  const [editStatus, setEditStatus] = useState<GuestTicketRow['status']>('diagnostico');
  const [editAssigned, setEditAssigned] = useState('Yorman Pinto');
  const [editDiagnosis, setEditDiagnosis] = useState('');
  const [editWarranty, setEditWarranty] = useState('');
  const [editHours, setEditHours] = useState('1');

  const loadPaymentProviders = useCallback(async () => {
    try {
      const resp = await fetch('/api/payments/providers');
      const data = await resp.json();
      if (resp.ok && Array.isArray(data.providers)) {
        setPaymentProviders(data.providers);
      }
    } catch {
      // handled gracefully
    }
  }, []);

  const loadSupportRatesAudit = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/admin/support/rates-audit', {
        headers: { Authorization: `Bearer ${token || ''}` },
      });
      const data = await resp.json();
      if (resp.ok && data.summary) {
        setRatesAudit(data as SupportRatesAudit);
      }
    } catch {
      // handled gracefully
    }
  }, [isSuperAdmin, getIdToken]);

  const loadGuestTickets = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/admin/support/guest-tickets', {
        headers: { Authorization: `Bearer ${token || ''}` },
      });
      const data = await resp.json();
      if (resp.ok && Array.isArray(data.tickets)) {
        const guestRows: GuestTicketRow[] = data.tickets.map((t: Omit<GuestTicketRow, 'source'>) => ({
          ...t,
          source: 'guest_api',
        }));
        setTickets((prev) => {
          const fsOnly = prev.filter((p) => p.source === 'firestore');
          const merged = [...guestRows];
          fsOnly.forEach((f) => {
            if (!merged.some((m) => m.reference === f.reference)) merged.push(f);
          });
          return merged;
        });
      }
    } catch {
      // handled gracefully
    }
  }, [isSuperAdmin, getIdToken]);

  const selectTicketForEdit = (t: GuestTicketRow) => {
    setSelectedTicket(t);
    setEditStatus(t.status);
    setEditAssigned(t.assignedTo || staffProfile?.name || 'Yorman Pinto');
    setEditDiagnosis(t.diagnosis || '');
    setEditWarranty(t.warrantyInfo || 'Garantía estándar KB Soporte');
    setEditHours(String(t.hoursLogged || 0));
  };

  const saveTicketUpdate = async () => {
    if (!selectedTicket) return;
    try {
      if (selectedTicket.source === 'guest_api') {
        const token = await getIdToken();
        const resp = await fetch(`/api/admin/support/guest-tickets/${encodeURIComponent(selectedTicket.reference)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token || ''}`,
          },
          body: JSON.stringify({
            status: editStatus,
            assignedTo: editAssigned,
            diagnosis: editDiagnosis,
            warrantyInfo: editWarranty,
            hoursLogged: Number(editHours) || 0,
          }),
        });
        if (!resp.ok) throw new Error('Error actualizando ticket invitado.');
        void loadGuestTickets();
      } else {
        await updateDoc(doc(db, 'support_tickets', selectedTicket.reference), {
          status: editStatus,
          assignedTo: editAssigned,
          diagnosis: editDiagnosis,
          warrantyInfo: editWarranty,
          hoursLogged: Number(editHours) || 0,
          updatedAt: serverTimestamp(),
        });
      }
      notify('ok', `Ticket ${selectedTicket.reference} actualizado.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando ticket.');
    }
  };

  // --- 8. Team & RBAC Users (Super Admin only) ---
  const [teamList, setTeamList] = useState<Array<{ id: string; name: string; email: string; role: StaffRole; modules: string[]; active: boolean }>>([]);
  const [newMemberUid, setNewMemberUid] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<StaffRole>('tech_lead');
  const [newMemberModules, setNewMemberModules] = useState<string[]>(['tickets', 'portfolios']);

  const handleSaveTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = newMemberUid.trim();
    if (!uid) return notify('err', 'Indica el UID de Firebase del miembro del equipo.');
    try {
      await setDoc(doc(db, 'team_members', uid), {
        email: newMemberEmail.trim().toLowerCase(),
        name: newMemberName.trim(),
        role: newMemberRole,
        title: newMemberRole === 'tech_lead' ? 'Software Developer & Tech Lead' : 'Community Manager & Digital Media',
        modules: newMemberModules,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      notify('ok', `Permisos RBAC guardados para ${newMemberName}.`);
      setNewMemberUid('');
      setNewMemberName('');
      setNewMemberEmail('');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error guardando miembro del equipo.');
    }
  };

  // Live Firestore subscriptions when Super Admin / Staff opens admin
  useEffect(() => {
    if (!isSuperAdmin) return;
    const unsubReviews = onSnapshot(collection(db, 'experience_reviews'), (snap) => {
      const list: ReviewRow[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          authorName: String(data.authorName || ''),
          company: typeof data.company === 'string' ? data.company : undefined,
          area: String(data.area || 'web'),
          comment: String(data.comment || ''),
          rating: Number(data.rating || 5),
          verificationType: String(data.verificationType || 'identity_confirmed'),
          status: (data.status as ReviewRow['status']) || 'pending',
          kbReply: typeof data.kbReply === 'string' ? data.kbReply : undefined,
          kbReplyAuthor: typeof data.kbReplyAuthor === 'string' ? data.kbReplyAuthor : undefined,
          rawData: data,
        });
      });
      setReviews(list);
    });

    const unsubTeam = onSnapshot(collection(db, 'team_members'), (snap) => {
      const list: typeof teamList = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          name: String(data.name || ''),
          email: String(data.email || ''),
          role: (data.role as StaffRole) || 'support_agent',
          modules: Array.isArray(data.modules) ? data.modules.map(String) : [],
          active: Boolean(data.active),
        });
      });
      setTeamList(list);
    });

    const unsubTickets = onSnapshot(collection(db, 'support_tickets'), (snap) => {
      const fsRows: GuestTicketRow[] = [];
      snap.forEach((d) => {
        const data = d.data();
        fsRows.push({
          reference: String(data.reference || d.id),
          clientName: String(data.clientName || ''),
          serviceType: String(data.serviceType || ''),
          deviceInfo: String(data.deviceInfo || ''),
          description: String(data.description || ''),
          priority: (data.priority as GuestTicketRow['priority']) || 'media',
          status: (data.status as GuestTicketRow['status']) || 'recibido',
          assignedTo: String(data.assignedTo || 'Pendiente'),
          diagnosis: String(data.diagnosis || ''),
          warrantyInfo: String(data.warrantyInfo || ''),
          hoursLogged: Number(data.hoursLogged || 0),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          source: 'firestore',
        });
      });
      setTickets((prev) => {
        const guestOnly = prev.filter((p) => p.source === 'guest_api');
        return [...guestOnly, ...fsRows.filter((f) => !guestOnly.some((g) => g.reference === f.reference))];
      });
    });

    void loadFinanceOverview();
    void loadGuestTickets();
    void loadPaymentProviders();
    void loadSupportRatesAudit();

    return () => {
      unsubReviews();
      unsubTeam();
      unsubTickets();
    };
  }, [isSuperAdmin, loadFinanceOverview, loadGuestTickets, loadPaymentProviders, loadSupportRatesAudit]);

  // --- Access Control Gates ---
  if (authLoading) {
    return (
      <div className="pt-36 pb-24 min-h-screen bg-[#F7F4EE] flex items-center justify-center">
        <p className="text-sm font-bold text-neutral-500">Verificando credenciales KB...</p>
      </div>
    );
  }

  if (!user || !isStaff) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-[#F7F4EE] px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-[2.2rem] border border-black/10 p-8 text-center shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-[#171717] text-[#28D6BF] flex items-center justify-center mx-auto mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#171717] mb-2">
            {initialMode === 'tech_panel' ? 'Panel Técnico KB Soporte' : 'KB Control Center'}
          </h1>
          <p className="text-xs text-neutral-600 leading-relaxed mb-6">
            {!user
              ? 'Acceso exclusivo para dirección y equipo técnico autorizado de KB Taller Creativo mediante autenticación verificada.'
              : `La cuenta ${user.email} no tiene permisos de administración asignados. Si perteneces al equipo KB, solicita a dirección que active tu UID.`}
          </p>
          {user && (
            <div className="p-3 rounded-xl bg-[#F7F4EE] text-[11px] font-mono text-neutral-700 mb-5 break-all">
              Tu UID: {user.uid}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            {!user && (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" /> Iniciar sesión con Google
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F7F4EE] text-[#171717] text-xs font-bold border border-black/10 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Volver a la web
            </button>
          </div>
        </div>
      </div>
    );
  }

  const allowedTabs = ALL_MODULES.filter((m) => canAccessModule(m.key));

  return (
    <div className="pt-28 pb-24 min-h-screen bg-[#F7F4EE] text-[#171717]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-[#171717] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver al sitio público
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7 text-[#28D6BF]" />
              {initialMode === 'tech_panel' ? 'Panel Técnico KB Soporte' : 'KB Control Center'}
            </h1>
            <p className="text-xs text-neutral-500">
              Sesión autorizada: <strong>{staffProfile?.name}</strong> ({staffProfile?.role}) · Área privada no indexada
            </p>
          </div>

          {toast && (
            <div
              className={`px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm ${
                toast.type === 'ok'
                  ? 'bg-[#171717] text-[#28D6BF]'
                  : 'bg-red-600 text-white'
              }`}
            >
              {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{toast.text}</span>
            </div>
          )}
        </div>

        {/* Module Selector Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {allowedTabs.map((mod) => {
            const Icon = mod.icon;
            const active = activeTab === mod.key;
            return (
              <button
                key={mod.key}
                type="button"
                onClick={() => setActiveTab(mod.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-white text-neutral-700 border-black/10 hover:border-[#28D6BF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {mod.label}
              </button>
            );
          })}
        </div>

        {/* MODULE 1: CAMPAIGNS */}
        {activeTab === 'campaigns' && canAccessModule('campaigns') && (
          <div className="bg-white rounded-[2rem] border border-black/8 p-7 shadow-sm max-w-3xl space-y-6">
            <div>
              <h2 className="text-xl font-extrabold mb-1">Campaña Temporal: KB Christmas Edition 2026</h2>
              <p className="text-xs text-neutral-500">
                Activa o desactiva la banda tridimensional navideña exclusivamente dentro del catálogo sin tocar código.
              </p>
            </div>
            <label className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F4EE] border border-black/8 cursor-pointer">
              <div>
                <p className="text-sm font-bold">Mostrar banda 3D navideña en el catálogo</p>
                <p className="text-xs text-neutral-500">Estado actual: {christmasEnabled ? 'ACTIVA' : 'OCULTA'}</p>
              </div>
              <input
                type="checkbox"
                checked={christmasEnabled}
                onChange={(e) => setChristmasEnabled(e.target.checked)}
                className="w-5 h-5 accent-[#171717]"
              />
            </label>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Titular campaña</label>
                <input
                  type="text"
                  value={christmasHeadline}
                  onChange={(e) => setChristmasHeadline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Subtítulo / cita de campaña</label>
                <input
                  type="text"
                  value={christmasSubheadline}
                  onChange={(e) => setChristmasSubheadline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={saveGlobalSettings}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer"
            >
              <Save className="w-4 h-4" /> Guardar campaña en vivo
            </button>
          </div>
        )}

        {/* MODULE 2: CATALOG CMS */}
        {activeTab === 'catalog' && canAccessModule('catalog') && (
          <form onSubmit={handleSaveCatalogProduct} className="bg-white rounded-[2rem] border border-black/8 p-7 shadow-sm max-w-3xl space-y-4">
            <h2 className="text-xl font-extrabold">Publicar / Actualizar Producto de Catálogo</h2>
            <p className="text-xs text-neutral-500">
              Solo guarda precios públicos aprobados (nunca costes ni márgenes). Valida tarifas mayoristas antes en el módulo Finanzas Privadas.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="SKU (Ej. KB-THM-600)" value={prodSku} onChange={(e) => setProdSku(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
              <input required placeholder="Nombre del producto" value={prodName} onChange={(e) => setProdName(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select value={prodCollection} onChange={(e) => setProdCollection(e.target.value as typeof prodCollection)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm bg-white">
                <option value="thermal">KB Thermal Collection</option>
                <option value="jewelry">KB Jewelry Collection</option>
                <option value="start_business">KB Start Business</option>
              </select>
              <select value={prodStatus} onChange={(e) => setProdStatus(e.target.value as typeof prodStatus)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm bg-white">
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
              </select>
            </div>
            <textarea required rows={3} placeholder="Descripción limpia del producto" value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">ES Individual (€)</label>
                <input type="number" step="0.1" value={prodPriceEsInd} onChange={(e) => setProdPriceEsInd(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">ES Mayorista (€)</label>
                <input type="number" step="0.1" value={prodPriceEsWh} onChange={(e) => setProdPriceEsWh(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">VE Mayorista ($)</label>
                <input type="number" step="0.1" value={prodPriceVeWh} onChange={(e) => setProdPriceVeWh(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-sm" />
              </div>
            </div>
            <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer">
              <Plus className="w-4 h-4" /> Guardar producto en Firestore
            </button>
          </form>
        )}

        {/* MODULE 3: PRIVATE FINANCIAL ENGINE (SUPER ADMIN ONLY, SERVER-SIDE) */}
        {activeTab === 'finance' && isSuperAdmin && (
          <div className="space-y-6">
            <div className="bg-[#171717] text-white rounded-[2rem] p-7 border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#28D6BF]">
                    <Lock className="w-3.5 h-3.5" /> Motor Confidencial Server-Side · Solo Dirección
                  </span>
                  <h2 className="text-xl font-extrabold mt-1">
                    Simulador y Validador de Márgenes (Protección Cero Pérdidas)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void loadFinanceOverview()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-xs font-bold hover:bg-white/20 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${financeLoading ? 'animate-spin' : ''}`} /> Actualizar
                </button>
              </div>

              {/* Price Validation Simulator */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-5 rounded-2xl bg-white/5 border border-white/10 mb-6">
                <select
                  value={selectedSku}
                  onChange={(e) => {
                    const sku = e.target.value;
                    setSelectedSku(sku);
                    const found = financeItems.find((i) => i.sku === sku);
                    if (found) {
                      setProposedEs(String(found.proposedEsWholesaleEur));
                      setProposedVe(String(found.proposedVeWholesaleUsd));
                    }
                  }}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-[#111] border border-white/15 text-xs text-white"
                >
                  {financeItems.map((it) => (
                    <option key={it.sku} value={it.sku}>
                      {it.sku} — {it.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.1"
                  value={proposedEs}
                  onChange={(e) => setProposedEs(e.target.value)}
                  placeholder="Tarifa ES (€)"
                  className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#111] border border-white/15 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.1"
                  value={proposedVe}
                  onChange={(e) => setProposedVe(e.target.value)}
                  placeholder="Tarifa VE ($)"
                  className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#111] border border-white/15 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => void runFinanceValidation(false)}
                  className="md:col-span-2 py-2.5 rounded-xl bg-white/15 text-white text-xs font-bold hover:bg-white/25 cursor-pointer"
                >
                  Simular
                </button>
                <button
                  type="button"
                  onClick={() => void runFinanceValidation(true)}
                  className="md:col-span-2 py-2.5 rounded-xl bg-[#28D6BF] text-[#171717] text-xs font-extrabold hover:bg-white cursor-pointer"
                >
                  Validar y Aplicar
                </button>
              </div>

              {simResult && (
                <div
                  className={`p-4 rounded-2xl mb-6 border text-xs ${
                    simResult.approved
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                      : 'bg-red-950/60 border-red-500/40 text-red-200'
                  }`}
                >
                  <p className="font-bold mb-1">
                    {simResult.approved
                      ? `APROBADO (${simResult.sku}) — Margen ES: ${simResult.marginEsPct}% (€${simResult.netProfitEsEur}) | Margen VE: ${simResult.marginVePct}% ($${simResult.netProfitVeUsd})`
                      : `BLOQUEADO POR PROTECCIÓN FINANCIERA (${simResult.sku})`}
                  </p>
                  {simResult.reasons.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5">
                      {simResult.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400">
                      <th className="py-2 pr-3">SKU</th>
                      <th className="py-2 pr-3">Coste ES</th>
                      <th className="py-2 pr-3">Tarifa ES</th>
                      <th className="py-2 pr-3">Margen ES</th>
                      <th className="py-2 pr-3">Coste VE</th>
                      <th className="py-2 pr-3">Tarifa VE</th>
                      <th className="py-2 pr-3">Margen VE</th>
                      <th className="py-2">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financeItems.map((row) => (
                      <tr key={row.sku} className="border-b border-white/5">
                        <td className="py-2.5 pr-3 font-mono text-[11px]">{row.sku}</td>
                        <td className="py-2.5 pr-3">€{row.totalCostEsEur}</td>
                        <td className="py-2.5 pr-3 font-bold">€{row.proposedEsWholesaleEur}</td>
                        <td className="py-2.5 pr-3 text-[#28D6BF]">{row.marginEsPct}%</td>
                        <td className="py-2.5 pr-3">${row.totalCostVeUsd}</td>
                        <td className="py-2.5 pr-3 font-bold">${row.proposedVeWholesaleUsd}</td>
                        <td className="py-2.5 pr-3 text-[#28D6BF]">{row.marginVePct}%</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.approved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                            {row.approved ? 'RENTABLE' : 'REVISAR'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MODULE 4: PORTFOLIOS CMS */}
        {activeTab === 'portfolios' && canAccessModule('portfolios') && (
          <form onSubmit={handleSavePortfolio} className="bg-white rounded-[2rem] border border-black/8 p-7 shadow-sm max-w-3xl space-y-4">
            <h2 className="text-xl font-extrabold">Publicar Proyecto Real en Portafolios</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select value={pfArea} onChange={(e) => setPfArea(e.target.value as typeof pfArea)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm bg-white">
                <option value="creative">KB Creative Gallery (Identidad Visual)</option>
                <option value="web">KB Web Showroom (Desarrollo Web)</option>
                <option value="tech">KB Tech Lab (Software &amp; Plataformas)</option>
              </select>
              <select value={pfStatus} onChange={(e) => setPfStatus(e.target.value as typeof pfStatus)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm bg-white">
                <option value="published">Publicado</option>
                <option value="draft">Borrador</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Slug único (ej. identidad-cafe-norte)" value={pfSlug} onChange={(e) => setPfSlug(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
              <input required placeholder="Título del proyecto" value={pfTitle} onChange={(e) => setPfTitle(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input placeholder="Cliente o marca real" value={pfClient} onChange={(e) => setPfClient(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
              <input placeholder="URL pública (https://...)" value={pfLiveUrl} onChange={(e) => setPfLiveUrl(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
            </div>
            <textarea required rows={3} placeholder="Descripción del proyecto y solución entregada" value={pfDesc} onChange={(e) => setPfDesc(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
            <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer">
              <Plus className="w-4 h-4" /> Publicar en portafolio
            </button>
          </form>
        )}

        {/* MODULE 5: KB EXPERIENCES MODERATION & PRIVATE INVITES */}
        {activeTab === 'experiences' && canAccessModule('experiences') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-[2rem] border border-black/8 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold">Generar Invitación Privada a Cliente</h2>
              <p className="text-xs text-neutral-500">
                Crea un código único para que un cliente real deje una valoración con insignia «Cliente verificado».
              </p>
              <form onSubmit={handleGenerateInvite} className="space-y-3">
                <select value={inviteArea} onChange={(e) => setInviteArea(e.target.value as typeof inviteArea)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-xs bg-white">
                  <option value="web">KB Web &amp; Ecommerce</option>
                  <option value="software">KB Software &amp; Automatización</option>
                  <option value="marketing">KB Marketing &amp; Diseño</option>
                  <option value="soporte">KB Soporte Técnico</option>
                  <option value="personalizados">KB Personalizados</option>
                  <option value="formacion">KB Talleres &amp; Formación</option>
                </select>
                <input required placeholder="Proyecto o pedido realizado" value={inviteProject} onChange={(e) => setInviteProject(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-xs" />
                <input placeholder="Nombre del cliente (referencia interna)" value={inviteClient} onChange={(e) => setInviteClient(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-xs" />
                <button type="submit" className="w-full py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer">
                  Generar código de verificación
                </button>
              </form>
              {generatedInviteCode && (
                <div className="p-4 rounded-2xl bg-[#F7F4EE] border border-[#28D6BF] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-neutral-500">Código listo para enviar</p>
                    <p className="font-mono text-base font-extrabold">{generatedInviteCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(generatedInviteCode);
                      setCopiedInvite(true);
                      setTimeout(() => setCopiedInvite(false), 2000);
                    }}
                    className="p-2 rounded-full bg-white border border-black/10 cursor-pointer"
                  >
                    {copiedInvite ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-[2rem] border border-black/8 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold">Moderación &amp; Respuestas Oficiales ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <p className="text-xs text-neutral-500 py-6">Aún no hay experiencias enviadas para moderar.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-[#F7F4EE] border border-black/8 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">{rev.authorName} ({rev.rating}★)</p>
                        <p className="text-[11px] text-neutral-500">{rev.area} · {rev.verificationType} · Estado: <strong>{rev.status}</strong></p>
                      </div>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => handleModerateReview(rev, 'published')} className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">Publicar</button>
                        <button type="button" onClick={() => handleModerateReview(rev, 'flagged')} className="px-3 py-1 rounded-full bg-amber-600 text-white text-[10px] font-bold cursor-pointer">Marcar spam</button>
                      </div>
                    </div>
                    <p className="text-xs text-neutral-700">“{rev.comment}”</p>
                    <input
                      type="text"
                      placeholder="Escribir respuesta oficial de KB Taller Creativo..."
                      value={replyDrafts[rev.id] ?? rev.kbReply ?? ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* MODULE 6: LEARNING GUIDES CMS & MODULAR PAYMENT PROVIDERS */}
        {activeTab === 'guides' && canAccessModule('guides') && (
          <div className="space-y-6 max-w-4xl">
            <div className="bg-white rounded-[1.5rem] border border-black/8 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#171717]">
                    Arquitectura Modular de Pagos (Guías y Carrito Global)
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Tarifas exactas verificadas en servidor (3,00 € c/u · 6,00 € ambas). Cobros reales desactivados hasta añadir claves oficiales.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                  Modo Pruebas Seguro
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {paymentProviders.map((prov) => (
                  <div key={prov.id} className="p-3.5 rounded-xl bg-[#F7F4EE] border border-black/8">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold text-[#171717]">{prov.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          prov.configured
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        {prov.configured ? 'Claves detectadas' : 'Sandbox listo'}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 leading-snug">{prov.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSaveGuide} className="bg-white rounded-[2rem] border border-black/8 p-7 shadow-sm space-y-4">
              <h2 className="text-xl font-extrabold">Publicar Guía en KB Learning Library</h2>
              <p className="text-xs text-neutral-500">
                Sube el PDF completo a <code>private_storage/guides/&lt;slug&gt;.pdf</code> en el servidor para habilitar la descarga temporal firmada tras compra.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="Slug (ej. guia-marca-propia)" value={gSlug} onChange={(e) => setGSlug(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
                <input required placeholder="Título de la guía" value={gTitle} onChange={(e) => setGTitle(e.target.value)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input placeholder="Categoría" value={gCategory} onChange={(e) => setGCategory(e.target.value)} className="px-3 py-2.5 rounded-xl border border-black/15 text-xs" />
                <select value={gLevel} onChange={(e) => setGLevel(e.target.value as typeof gLevel)} className="px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-white">
                  <option value="Inicial">Inicial</option>
                  <option value="Intermedio">Intermedio</option>
                  <option value="Avanzado">Avanzado</option>
                </select>
                <select value={gStatus} onChange={(e) => setGStatus(e.target.value as typeof gStatus)} className="px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-white">
                  <option value="draft">Borrador</option>
                  <option value="published">Publicada</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="0.5" value={gPrice} onChange={(e) => setGPrice(e.target.value)} placeholder="Precio" className="px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
                <select value={gCurrency} onChange={(e) => setGCurrency(e.target.value as typeof gCurrency)} className="px-4 py-2.5 rounded-xl border border-black/15 text-sm bg-white">
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
              <textarea required rows={3} placeholder="Descripción editorial y temario" value={gDesc} onChange={(e) => setGDesc(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
              <button type="submit" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#8064C4] cursor-pointer">
                <Plus className="w-4 h-4" /> Guardar guía digital
              </button>
            </form>
          </div>
        )}

        {/* MODULE 7: KB SOPORTE & TECHNICAL PANEL */}
        {activeTab === 'tickets' && canAccessModule('tickets') && (
          <div className="space-y-5">
            {isSuperAdmin && ratesAudit && (
              <div className="bg-white rounded-[1.5rem] border border-amber-300/70 p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-sm font-extrabold text-[#171717] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Auditoría Privada de Tarifas — KB Soporte
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase">
                    Solo Dirección
                  </span>
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed mb-3">{ratesAudit.summary}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-3">
                  {ratesAudit.discrepanciesChecked.map((item) => (
                    <div key={item.serviceId} className="p-2.5 rounded-xl bg-[#F7F4EE] border border-black/6 text-[11px]">
                      <p className="font-bold text-[#171717]">{item.label}</p>
                      <p className="text-neutral-600">{item.action}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] font-semibold text-[#171717]">{ratesAudit.nextStep}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-[2rem] border border-black/8 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">Tickets Recibidos ({tickets.length})</h2>
                <button type="button" onClick={() => void loadGuestTickets()} className="p-2 rounded-full bg-[#F7F4EE] cursor-pointer">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              {tickets.length === 0 ? (
                <p className="text-xs text-neutral-500 py-8 text-center">
                  No hay tickets registrados aún. Los casos creados desde /soporte aparecerán aquí automáticamente.
                </p>
              ) : (
                tickets.map((t) => (
                  <button
                    key={t.reference}
                    type="button"
                    onClick={() => selectTicketForEdit(t)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selectedTicket?.reference === t.reference
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-[#F7F4EE] border-black/8 hover:border-[#28D6BF]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span className="font-bold text-[#28D6BF]">{t.reference}</span>
                      <span className="uppercase">{t.status}</span>
                    </div>
                    <p className="text-sm font-bold">{t.clientName}</p>
                    <p className="text-xs opacity-75 line-clamp-1">{t.serviceType} · {t.deviceInfo}</p>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-[2rem] border border-black/8 p-6 shadow-sm">
              {!selectedTicket ? (
                <p className="text-sm text-neutral-500 py-16 text-center">
                  Selecciona un ticket para diagnosticar, registrar horas, actualizar garantías o exportar el informe PDF.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/10">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#28D6BF]">{selectedTicket.reference}</p>
                      <h3 className="text-lg font-extrabold">{selectedTicket.clientName} — {selectedTicket.serviceType}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadTechnicalReportPdf({
                          reference: selectedTicket.reference,
                          clientName: selectedTicket.clientName,
                          serviceType: selectedTicket.serviceType,
                          deviceInfo: selectedTicket.deviceInfo,
                          priority: selectedTicket.priority,
                          status: editStatus,
                          assignedTo: editAssigned,
                          diagnosis: editDiagnosis,
                          warrantyInfo: editWarranty,
                          hoursLogged: Number(editHours) || 0,
                          createdAt: selectedTicket.createdAt,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" /> Exportar Informe PDF
                    </button>
                  </div>

                  <p className="text-xs bg-[#F7F4EE] p-3.5 rounded-xl text-neutral-700">
                    <strong>Incidencia reportada:</strong> {selectedTicket.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Estado</label>
                      <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as GuestTicketRow['status'])} className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs bg-white">
                        <option value="recibido">Recibido</option>
                        <option value="diagnostico">Diagnóstico</option>
                        <option value="en_proceso">En proceso</option>
                        <option value="esperando_cliente">Esperando cliente</option>
                        <option value="resuelto">Resuelto</option>
                        <option value="cerrado">Cerrado</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Técnico asignado</label>
                      <input value={editAssigned} onChange={(e) => setEditAssigned(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Horas registradas</label>
                      <input type="number" step="0.5" min="0" value={editHours} onChange={(e) => setEditHours(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">Garantía aplicable</label>
                    <input value={editWarranty} onChange={(e) => setEditWarranty(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs" />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">Diagnóstico e intervención</label>
                    <textarea rows={4} value={editDiagnosis} onChange={(e) => setEditDiagnosis(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-black/15 text-xs" />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={saveTicketUpdate} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer">
                      <Save className="w-4 h-4" /> Guardar cambios técnicos
                    </button>
                    <a
                      href={buildWhatsAppUrl(`Hola ${selectedTicket.clientName}, te contactamos de KB Soporte sobre tu ticket ${selectedTicket.reference}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#28D6BF]/20 text-[#171717] text-xs font-bold"
                    >
                      Contactar cliente WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>
        )}

        {/* MODULE 8: TEAM & RBAC USERS (SUPER ADMIN ONLY) */}
        {activeTab === 'users' && isSuperAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleSaveTeamMember} className="lg:col-span-6 bg-white rounded-[2rem] border border-black/8 p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold">Autorizar Equipo KB (Yorman / María / Staff)</h2>
              <p className="text-xs text-neutral-500">
                Sin contraseñas por defecto: el miembro inicia sesión con Google, copia su UID en la pantalla de acceso y tú activas aquí su rol y módulos permitidos.
              </p>
              <input required placeholder="Firebase UID del miembro" value={newMemberUid} onChange={(e) => setNewMemberUid(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-xs font-mono" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Nombre (ej. Yorman Pinto)" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} className="px-3 py-2.5 rounded-xl border border-black/15 text-xs" />
                <input required type="email" placeholder="Correo Google autorizado" value={newMemberEmail} onChange={(e) => setNewMemberEmail(e.target.value)} className="px-3 py-2.5 rounded-xl border border-black/15 text-xs" />
              </div>
              <select value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value as StaffRole)} className="w-full px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-white">
                <option value="tech_lead">Tech Lead &amp; KB Soporte (Yorman Pinto)</option>
                <option value="creative_manager">Community Manager &amp; Contenido (María de los Ángeles Ruiz)</option>
                <option value="support_agent">Agente Técnico KB Soporte</option>
              </select>
              <div>
                <p className="text-[11px] font-bold mb-2">Módulos permitidos:</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_MODULES.filter((m) => m.key !== 'finance' && m.key !== 'users').map((m) => {
                    const checked = newMemberModules.includes(m.key);
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() =>
                          setNewMemberModules((prev) =>
                            checked ? prev.filter((k) => k !== m.key) : [...prev, m.key]
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                          checked ? 'bg-[#171717] text-white border-[#171717]' : 'bg-[#F7F4EE] text-neutral-600 border-black/10'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="submit" className="px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer">
                Activar permisos del miembro
              </button>
            </form>

            <div className="lg:col-span-6 bg-white rounded-[2rem] border border-black/8 p-6 shadow-sm space-y-3">
              <h2 className="text-lg font-extrabold">Miembros Autorizados ({teamList.length + 1})</h2>
              <div className="p-4 rounded-2xl bg-[#171717] text-white">
                <p className="text-sm font-bold">Karly Peña (Super Admin)</p>
                <p className="text-xs text-[#28D6BF]">karlylrak@gmail.com · Acceso total + Finanzas Privadas</p>
              </div>
              {teamList.map((tm) => (
                <div key={tm.id} className="p-4 rounded-2xl bg-[#F7F4EE] border border-black/8 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">{tm.name}</p>
                    <p className="text-xs text-neutral-500">{tm.email} · {tm.role}</p>
                    <p className="text-[10px] text-neutral-500 mt-1">Módulos: {tm.modules.join(', ')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteDoc(doc(db, 'team_members', tm.id))}
                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Revocar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODULE 9: WHATSAPP, SOCIALS & SEO SETTINGS */}
        {activeTab === 'settings' && canAccessModule('settings') && (
          <div className="bg-white rounded-[2rem] border border-black/8 p-7 shadow-sm max-w-3xl space-y-4">
            <h2 className="text-xl font-extrabold">WhatsApp Oficial, Redes Sociales, Google Reviews &amp; SEO</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Número WhatsApp (solo dígitos con prefijo)</label>
                <input value={whatsappRaw} onChange={(e) => setWhatsappRaw(e.target.value)} placeholder="34600000000" className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Formato visible WhatsApp</label>
                <input value={whatsappFormatted} onChange={(e) => setWhatsappFormatted(e.target.value)} placeholder="+34 600 000 000" className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Enlace oficial de Reseñas de Google (Google Business Profile)</label>
              <input value={googleReviewsUrl} onChange={(e) => setGoogleReviewsUrl(e.target.value)} placeholder="https://g.page/r/..." className="w-full px-4 py-2.5 rounded-xl border border-black/15 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="Instagram URL" className="px-3 py-2.5 rounded-xl border border-black/15 text-xs" />
              <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="LinkedIn URL" className="px-3 py-2.5 rounded-xl border border-black/15 text-xs" />
              <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="GitHub URL" className="px-3 py-2.5 rounded-xl border border-black/15 text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input value={ga4Id} onChange={(e) => setGa4Id(e.target.value)} placeholder="GA4 Measurement ID (G-XXXX)" className="px-4 py-2.5 rounded-xl border border-black/15 text-xs font-mono" />
              <input value={gscVerification} onChange={(e) => setGscVerification(e.target.value)} placeholder="Google Search Console Token" className="px-4 py-2.5 rounded-xl border border-black/15 text-xs font-mono" />
            </div>
            <button type="button" onClick={saveGlobalSettings} className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold hover:bg-[#28D6BF] hover:text-[#171717] cursor-pointer">
              <Save className="w-4 h-4" /> Guardar configuración global
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
