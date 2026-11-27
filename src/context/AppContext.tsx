import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import {
  auth,
  db,
  SUPER_ADMIN_EMAIL,
  signInWithGooglePopup,
  signOutUser,
  testFirestoreConnection,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase.ts';
import { KB_WHATSAPP_PHONE_RAW, KB_WHATSAPP_PHONE_FORMATTED } from '../data/agencyData.ts';
import { applyRouteSeo } from '../utils/seo.ts';
import { trackKbEvent } from '../utils/analytics.ts';

export type StaffRole = 'super_admin' | 'tech_lead' | 'creative_manager' | 'support_agent';

export interface StaffProfile {
  uid: string;
  email: string;
  name: string;
  role: StaffRole;
  title?: string;
  modules: string[];
  active: boolean;
}

export interface SiteSettings {
  christmasEnabled: boolean;
  christmasHeadline: string;
  christmasSubheadline: string;
  whatsappPhoneRaw: string;
  whatsappPhoneFormatted: string;
  googleReviewsUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  ga4Id: string;
  gscVerification: string;
}

export interface GlobalCartItem {
  id: string;
  sku: string;
  name: string;
  kind: 'physical' | 'wholesale' | 'digital';
  imageUrl: string;
  variant: string;
  brandOption?: 'Con marca KB' | 'Sin marca KB' | 'Con mi propia marca';
  personalizationNote?: string;
  quantity: number;
  unitPrice: number | null;
  currency: 'EUR' | 'USD' | 'CUSTOM';
  quoteOnly?: boolean;
}

export interface ZoomMediaItem {
  src: string;
  title: string;
  subtitle?: string;
}

export interface ZoomState {
  items: ZoomMediaItem[];
  startIndex: number;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  christmasEnabled: true,
  christmasHeadline: 'Esta Navidad, regala identidad.',
  christmasSubheadline: '«Detalles únicos que convierten tus ideas en recuerdos».',
  whatsappPhoneRaw: KB_WHATSAPP_PHONE_RAW,
  whatsappPhoneFormatted: KB_WHATSAPP_PHONE_FORMATTED,
  googleReviewsUrl: '',
  instagramUrl: 'https://www.instagram.com/',
  linkedinUrl: 'https://www.linkedin.com/',
  githubUrl: 'https://github.com/',
  ga4Id: import.meta.env.VITE_GA4_MEASUREMENT_ID || '',
  gscVerification: import.meta.env.VITE_GSC_VERIFICATION || '',
};

interface AppContextValue {
  // Navigation
  currentPath: string;
  queryParams: URLSearchParams;
  navigate: (to: string, opts?: { hash?: string; scrollTop?: boolean }) => void;
  // Auth & RBAC
  user: User | null;
  authLoading: boolean;
  staffProfile: StaffProfile | null;
  isSuperAdmin: boolean;
  isStaff: boolean;
  canAccessModule: (moduleKey: string) => boolean;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  // Auth Modal
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  // Live Site Settings
  siteSettings: SiteSettings;
  // Contextual WhatsApp
  whatsappCustomMessage: string | undefined;
  openWhatsApp: (message?: string) => void;
  clearWhatsAppMessage: () => void;
  buildWhatsAppUrl: (message?: string) => string;
  // Home Services Category Sync
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  // Global Unified Cart (Physical + Wholesale + Digital)
  cartItems: GlobalCartItem[];
  cartCount: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToGlobalCart: (item: Omit<GlobalCartItem, 'id'> & { id?: string }) => void;
  updateCartQuantity: (id: string, delta: number) => void;
  removeCartItem: (id: string) => void;
  clearCart: () => void;
  // Universal Interactive Zoom Lightbox
  zoomState: ZoomState | null;
  openZoom: (items: ZoomMediaItem[], startIndex?: number) => void;
  closeZoom: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationState, setLocationState] = useState<{ pathname: string; search: string }>(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  }));

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [staffProfile, setStaffProfile] = useState<StaffProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [whatsappCustomMessage, setWhatsappCustomMessage] = useState<string | undefined>(undefined);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Global Unified Cart (in-memory + session-safe, zero sensitive financial fields)
  const [cartItems, setCartItems] = useState<GlobalCartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  // Universal Zoom Lightbox
  const [zoomState, setZoomState] = useState<ZoomState | null>(null);

  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    applyRouteSeo(locationState.pathname, siteSettings.gscVerification);
  }, [locationState.pathname, siteSettings.gscVerification]);

  useEffect(() => {
    const ref = doc(db, 'site_settings', 'global');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSiteSettings({
            christmasEnabled:
              typeof data.christmasEnabled === 'boolean'
                ? data.christmasEnabled
                : DEFAULT_SITE_SETTINGS.christmasEnabled,
            christmasHeadline:
              typeof data.christmasHeadline === 'string' && data.christmasHeadline.trim()
                ? data.christmasHeadline
                : DEFAULT_SITE_SETTINGS.christmasHeadline,
            christmasSubheadline:
              typeof data.christmasSubheadline === 'string' && data.christmasSubheadline.trim()
                ? data.christmasSubheadline
                : DEFAULT_SITE_SETTINGS.christmasSubheadline,
            whatsappPhoneRaw:
              typeof data.whatsappPhoneRaw === 'string' && data.whatsappPhoneRaw.trim()
                ? data.whatsappPhoneRaw.replace(/[^\d]/g, '')
                : DEFAULT_SITE_SETTINGS.whatsappPhoneRaw,
            whatsappPhoneFormatted:
              typeof data.whatsappPhoneFormatted === 'string' && data.whatsappPhoneFormatted.trim()
                ? data.whatsappPhoneFormatted
                : DEFAULT_SITE_SETTINGS.whatsappPhoneFormatted,
            googleReviewsUrl: typeof data.googleReviewsUrl === 'string' ? data.googleReviewsUrl : '',
            instagramUrl:
              typeof data.instagramUrl === 'string' && data.instagramUrl.trim()
                ? data.instagramUrl
                : DEFAULT_SITE_SETTINGS.instagramUrl,
            linkedinUrl:
              typeof data.linkedinUrl === 'string' && data.linkedinUrl.trim()
                ? data.linkedinUrl
                : DEFAULT_SITE_SETTINGS.linkedinUrl,
            githubUrl:
              typeof data.githubUrl === 'string' && data.githubUrl.trim()
                ? data.githubUrl
                : DEFAULT_SITE_SETTINGS.githubUrl,
            ga4Id: typeof data.ga4Id === 'string' ? data.ga4Id : DEFAULT_SITE_SETTINGS.ga4Id,
            gscVerification:
              typeof data.gscVerification === 'string'
                ? data.gscVerification
                : DEFAULT_SITE_SETTINGS.gscVerification,
          });
        }
      },
      (err) => {
        console.warn('Site settings snapshot warning:', err.message);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (!fbUser || !fbUser.emailVerified) {
        setStaffProfile(null);
        setAuthLoading(false);
        return;
      }

      const emailLower = (fbUser.email || '').toLowerCase();
      if (emailLower === SUPER_ADMIN_EMAIL) {
        setStaffProfile({
          uid: fbUser.uid,
          email: emailLower,
          name: 'Karly Peña',
          role: 'super_admin',
          title: 'Full Stack Developer & Creative Director',
          modules: [
            'campaigns',
            'catalog',
            'finance',
            'portfolios',
            'experiences',
            'guides',
            'tickets',
            'users',
            'settings',
          ],
          active: true,
        });
        setAuthLoading(false);
        return;
      }

      try {
        const staffRef = doc(db, 'team_members', fbUser.uid);
        const snap = await getDoc(staffRef);
        if (snap.exists() && snap.data().active === true) {
          const d = snap.data();
          setStaffProfile({
            uid: fbUser.uid,
            email: String(d.email || emailLower),
            name: String(d.name || fbUser.displayName || 'Equipo KB'),
            role: (d.role as StaffRole) || 'support_agent',
            title: typeof d.title === 'string' ? d.title : undefined,
            modules: Array.isArray(d.modules) ? d.modules.map(String) : [],
            active: true,
          });
        } else {
          setStaffProfile(null);
        }
      } catch (err) {
        if (err instanceof Error && !err.message.includes('permission')) {
          try {
            handleFirestoreError(err, OperationType.GET, `team_members/${fbUser.uid}`);
          } catch {
            // handled
          }
        }
        setStaffProfile(null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const navigate = useCallback(
    (to: string, opts?: { hash?: string; scrollTop?: boolean }) => {
      const url = new URL(to, window.location.origin);
      const nextUrl = `${url.pathname}${url.search}${opts?.hash ? `#${opts.hash}` : url.hash}`;
      window.history.pushState({}, '', nextUrl);
      setLocationState({ pathname: url.pathname || '/', search: url.search || '' });

      const targetHash = opts?.hash || url.hash.replace(/^#/, '');
      if (targetHash) {
        setTimeout(() => {
          const el = document.getElementById(targetHash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else if (opts?.scrollTop !== false) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const isSuperAdmin = useMemo(
    () => Boolean(user?.emailVerified && user.email?.toLowerCase() === SUPER_ADMIN_EMAIL),
    [user]
  );

  const isStaff = useMemo(() => Boolean(isSuperAdmin || staffProfile?.active), [isSuperAdmin, staffProfile]);

  const canAccessModule = useCallback(
    (moduleKey: string) => {
      if (isSuperAdmin) return true;
      if (!staffProfile?.active) return false;
      return staffProfile.modules.includes(moduleKey);
    },
    [isSuperAdmin, staffProfile]
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      return await signInWithGooglePopup();
    } catch (err) {
      console.error('Google Sign-In error:', err);
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setStaffProfile(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const openWhatsApp = useCallback((message?: string) => {
    trackKbEvent('whatsapp_click', { context: 'drawer' });
    setWhatsappCustomMessage(
      message || '¡Hola KB Taller Creativo! Me gustaría solicitar información o una cotización.'
    );
  }, []);

  const clearWhatsAppMessage = useCallback(() => {
    setWhatsappCustomMessage(undefined);
  }, []);

  const buildWhatsAppUrl = useCallback(
    (message?: string) => {
      const text = message?.trim() || '¡Hola KB Taller Creativo!';
      const phone = siteSettings.whatsappPhoneRaw || KB_WHATSAPP_PHONE_RAW;
      return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    },
    [siteSettings.whatsappPhoneRaw]
  );

  // Global Cart Actions
  const addToGlobalCart = useCallback((incoming: Omit<GlobalCartItem, 'id'> & { id?: string }) => {
    const keyId =
      incoming.id ||
      `${incoming.sku}::${incoming.variant}::${incoming.brandOption || ''}::${incoming.currency}::${incoming.kind}`;
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.id === keyId);
      if (idx >= 0) {
        const updated = [...prev];
        // Digital guides stay at quantity 1 unless user increases manually
        updated[idx] = {
          ...updated[idx],
          quantity: incoming.kind === 'digital' ? updated[idx].quantity : updated[idx].quantity + incoming.quantity,
        };
        return updated;
      }
      return [...prev, { ...incoming, id: keyId }];
    });
    trackKbEvent('add_to_cart', { sku: incoming.sku, kind: incoming.kind, currency: incoming.currency });
    setCartDrawerOpen(true);
  }, []);

  const updateCartQuantity = useCallback((id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = item.quantity + delta;
          return nextQty <= 0 ? null : { ...item, quantity: nextQty };
        })
        .filter((x): x is GlobalCartItem => x !== null)
    );
  }, []);

  const removeCartItem = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  // Universal Zoom Actions
  const openZoom = useCallback((items: ZoomMediaItem[], startIndex = 0) => {
    if (!items.length) return;
    setZoomState({ items, startIndex });
  }, []);

  const closeZoom = useCallback(() => setZoomState(null), []);

  const queryParams = useMemo(() => new URLSearchParams(locationState.search), [locationState.search]);

  const value: AppContextValue = {
    currentPath: locationState.pathname,
    queryParams,
    navigate,
    user,
    authLoading,
    staffProfile,
    isSuperAdmin,
    isStaff,
    canAccessModule,
    signInWithGoogle,
    logout,
    getIdToken,
    authModalOpen,
    setAuthModalOpen,
    siteSettings,
    whatsappCustomMessage,
    openWhatsApp,
    clearWhatsAppMessage,
    buildWhatsAppUrl,
    selectedCategory,
    setSelectedCategory,
    cartItems,
    cartCount,
    cartDrawerOpen,
    setCartDrawerOpen,
    addToGlobalCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    zoomState,
    openZoom,
    closeZoom,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
