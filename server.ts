import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const CANONICAL_BASE = (process.env.APP_URL || 'https://www.kbtallercreativo.com').replace(/\/$/, '');

// Ephemeral server-only HMAC signing key for temporary download links & tokens
const SERVER_SIGNING_SECRET = process.env.SERVER_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

// Authorized Finance Admin emails (strictly server-side)
const AUTHORIZED_FINANCE_ADMINS = (process.env.KB_ADMIN_EMAILS || 'karlylrak@gmail.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

// Load Firebase Web API key safely from firebase-applet-config.json (for server-side ID token verification without Admin IAM)
let firebaseApiKey = '';
try {
  const fbConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(fbConfigPath)) {
    const parsed = JSON.parse(fs.readFileSync(fbConfigPath, 'utf-8'));
    firebaseApiKey = String(parsed.apiKey || '');
  }
} catch {
  firebaseApiKey = '';
}

// ============================================================================
// SERVER-ONLY PRIVATE FINANCIAL STRATEGY & COST FLOORS (NEVER EXPOSED PUBLICLY)
// ============================================================================
interface PrivateProductRecord {
  sku: string;
  name: string;
  collection: 'thermal' | 'jewelry' | 'start_business';
  categoryLabel: string;
  description: string;
  imageUrl: string;
  variants: string[];
  unitLabel: string;
  minWholesaleQty: number;
  christmasFeatured: boolean;
  packUnits?: number;
  packTier?: 'KB Start' | 'KB Growth' | 'KB Pro';
  // PUBLIC approved prices
  publicPrices: {
    esIndividualEur: number | null;
    esWholesaleUnitEur: number;
    veWholesaleUnitUsd: number;
    esFreeShippingEligible: boolean;
    veFreeShippingEligible: boolean;
  };
  // STRICTLY PRIVATE backend-only financial structure (NEVER sent to public endpoints)
  _privateFinancials: {
    acquisitionCostEur: number;
    prepAndPackagingEur: number;
    shippingAllocationEsEur: number;
    shippingAllocationVeUsd: number;
    supplierCode: string;
    maxAllowedReductionEur: number; // Up to 5 EUR/thermo or 3 EUR/jewelry piece
    minNetMarginFloorPct: number;
  };
}

const PRIVATE_CATALOG_STORE: PrivateProductRecord[] = [
  // --- KB THERMAL COLLECTION ---
  {
    sku: 'KB-THM-500-CLASICO',
    name: 'Termo Acero Inox Doble Pared 500ml',
    collection: 'thermal',
    categoryLabel: 'KB Thermal Collection',
    description: 'Botella térmica de acero inoxidable con aislamiento al vacío, acabado mate listo para personalización láser o sublimación de alta fijación.',
    imageUrl: '/src/assets/images/portfolio_cups_bottles_1791837879499.jpg',
    variants: ['Negro Carbón', 'Blanco Marfil', 'Turquesa KB', 'Acero Cepillado'],
    unitLabel: 'unidad',
    minWholesaleQty: 24,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 22,
      esWholesaleUnitEur: 13.5, // Adjusted conservatively within -5 EUR evaluation, zero loss
      veWholesaleUnitUsd: 14.5, // Special acquisition wholesale rate shipped from Spain
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 5.4,
      prepAndPackagingEur: 1.6,
      shippingAllocationEsEur: 1.2,
      shippingAllocationVeUsd: 3.4,
      supplierCode: 'SUP-ES-THM-01',
      maxAllowedReductionEur: 5,
      minNetMarginFloorPct: 22,
    },
  },
  {
    sku: 'KB-THM-350-TUMBLER',
    name: 'Vaso Térmico Tumbler 350ml con Tapa Hermética',
    collection: 'thermal',
    categoryLabel: 'KB Thermal Collection',
    description: 'Vaso térmico urbano de doble pared con tapa anti-derrame, ideal para café de especialidad, regalos corporativos y marca propia.',
    imageUrl: '/src/assets/images/case_study_sublimation_1791739628959.jpg',
    variants: ['Negro Mate', 'Arena Marfil', 'Verde Oliva', 'Rosa Empolvado'],
    unitLabel: 'unidad',
    minWholesaleQty: 24,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 19,
      esWholesaleUnitEur: 11.9,
      veWholesaleUnitUsd: 12.9,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 4.6,
      prepAndPackagingEur: 1.4,
      shippingAllocationEsEur: 1.1,
      shippingAllocationVeUsd: 3.1,
      supplierCode: 'SUP-ES-THM-01',
      maxAllowedReductionEur: 5,
      minNetMarginFloorPct: 22,
    },
  },
  {
    sku: 'KB-THM-750-PRO',
    name: 'Botella Térmica Outdoor 750ml Grabado Láser',
    collection: 'thermal',
    categoryLabel: 'KB Thermal Collection',
    description: 'Gran capacidad para oficina, deporte y viajes. Personalización de precisión en taller propio sin desgaste por uso diario.',
    imageUrl: '/src/assets/images/portfolio_cups_bottles_1791837879499.jpg',
    variants: ['Grafito Oscuro', 'Blanco Perla', 'Turquesa KB'],
    unitLabel: 'unidad',
    minWholesaleQty: 24,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 26,
      esWholesaleUnitEur: 16.5,
      veWholesaleUnitUsd: 17.5,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 6.9,
      prepAndPackagingEur: 1.8,
      shippingAllocationEsEur: 1.4,
      shippingAllocationVeUsd: 3.9,
      supplierCode: 'SUP-ES-THM-02',
      maxAllowedReductionEur: 5,
      minNetMarginFloorPct: 22,
    },
  },
  {
    sku: 'KB-THM-KIT-GIFT',
    name: 'Set Regalo Identidad (Termo + Textil Taller)',
    collection: 'thermal',
    categoryLabel: 'KB Thermal Collection',
    description: 'Combinación preparada en nuestro taller con termo térmico y pieza textil coordinada con identidad o dedicatoria personalizada.',
    imageUrl: '/src/assets/images/portfolio_textile_merch_1791837830911.jpg',
    variants: ['Edición Corporativa', 'Edición Regalo', 'Edición Navidad'],
    unitLabel: 'set',
    minWholesaleQty: 12,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 38,
      esWholesaleUnitEur: 26.5,
      veWholesaleUnitUsd: 28.5,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 11.5,
      prepAndPackagingEur: 3.2,
      shippingAllocationEsEur: 1.9,
      shippingAllocationVeUsd: 4.8,
      supplierCode: 'SUP-ES-KIT-01',
      maxAllowedReductionEur: 5,
      minNetMarginFloorPct: 24,
    },
  },

  // --- KB JEWELRY COLLECTION ---
  {
    sku: 'KB-JWL-COLLAR-ACERO',
    name: 'Collar Minimalista Acero Inoxidable 316L',
    collection: 'jewelry',
    categoryLabel: 'KB Jewelry Collection',
    description: 'Pieza de acero inoxidable hipoalergénico resistente al agua con opción de grabado fino y presentación lista para marca propia.',
    imageUrl: '/src/assets/images/case_study_branding_1791738090225.jpg',
    variants: ['Dorado Cálido', 'Plata Pulida', 'Oro Rosa'],
    unitLabel: 'pieza',
    minWholesaleQty: 20,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 16,
      esWholesaleUnitEur: 7.5, // Evaluated within -3 EUR reduction floor, zero loss
      veWholesaleUnitUsd: 8.2,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 2.3,
      prepAndPackagingEur: 1.1,
      shippingAllocationEsEur: 0.5,
      shippingAllocationVeUsd: 1.3,
      supplierCode: 'SUP-ES-JWL-01',
      maxAllowedReductionEur: 3,
      minNetMarginFloorPct: 25,
    },
  },
  {
    sku: 'KB-JWL-PULSERA-ID',
    name: 'Pulsera Placa Grabable Acero 316L',
    collection: 'jewelry',
    categoryLabel: 'KB Jewelry Collection',
    description: 'Pulsera delicada con placa personalizable para iniciales, fechas o micro-logotipo de marca. Empaque individual cuidado.',
    imageUrl: '/src/assets/images/case_study_branding_1791738090225.jpg',
    variants: ['Dorado 18K PVD', 'Acero Plata'],
    unitLabel: 'pieza',
    minWholesaleQty: 20,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 15,
      esWholesaleUnitEur: 6.9,
      veWholesaleUnitUsd: 7.5,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 2.0,
      prepAndPackagingEur: 1.0,
      shippingAllocationEsEur: 0.45,
      shippingAllocationVeUsd: 1.2,
      supplierCode: 'SUP-ES-JWL-01',
      maxAllowedReductionEur: 3,
      minNetMarginFloorPct: 25,
    },
  },
  {
    sku: 'KB-JWL-ARETES-CAPSULA',
    name: 'Aros & Pendientes Cápsula Acero Inoxidable',
    collection: 'jewelry',
    categoryLabel: 'KB Jewelry Collection',
    description: 'Selección curada de pendientes en acero inoxidable duradero con tarjeta personalizada de tu marca.',
    imageUrl: '/src/assets/images/case_study_branding_1791738090225.jpg',
    variants: ['Dorado Cálido', 'Plata Brillo'],
    unitLabel: 'par',
    minWholesaleQty: 20,
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: 14,
      esWholesaleUnitEur: 6.2,
      veWholesaleUnitUsd: 6.8,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 1.8,
      prepAndPackagingEur: 0.9,
      shippingAllocationEsEur: 0.4,
      shippingAllocationVeUsd: 1.1,
      supplierCode: 'SUP-ES-JWL-02',
      maxAllowedReductionEur: 3,
      minNetMarginFloorPct: 25,
    },
  },

  // --- KB START BUSINESS (WHOLESALE PACKS) ---
  {
    sku: 'KB-BIZ-START-THERMAL',
    name: 'Pack KB Start — 24 Termos Personalizados',
    collection: 'start_business',
    categoryLabel: 'KB Start Business',
    description: 'Plan de entrada para lanzar tu propia línea de termos térmicos con tu marca o selección curada. Envío incluido en pedidos elegibles.',
    imageUrl: '/src/assets/images/portfolio_cups_bottles_1791837879499.jpg',
    variants: ['Surtido Colores KB', 'Marca Propia', 'Edición Navidad'],
    unitLabel: 'pack (24 termos)',
    minWholesaleQty: 1,
    packUnits: 24,
    packTier: 'KB Start',
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: null,
      esWholesaleUnitEur: 312, // 13.00 EUR/termo
      veWholesaleUnitUsd: 336, // 14.00 USD/termo enviado desde España
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 129.6,
      prepAndPackagingEur: 36,
      shippingAllocationEsEur: 18,
      shippingAllocationVeUsd: 78,
      supplierCode: 'PACK-THM-24',
      maxAllowedReductionEur: 120, // 24 * 5 EUR max cap
      minNetMarginFloorPct: 22,
    },
  },
  {
    sku: 'KB-BIZ-START-JEWELRY',
    name: 'Pack KB Start — 1 kg de Bisutería Acero 316L',
    collection: 'start_business',
    categoryLabel: 'KB Start Business',
    description: 'Lote inicial de 1 kg en acero inoxidable seleccionado para emprender con alta rotación y opción de empaque con tu identidad.',
    imageUrl: '/src/assets/images/case_study_branding_1791738090225.jpg',
    variants: ['Mix Dorado & Plata', 'Colección Minimalista', 'Edición Regalo'],
    unitLabel: 'pack (1 kg)',
    minWholesaleQty: 1,
    packUnits: 1,
    packTier: 'KB Start',
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: null,
      esWholesaleUnitEur: 245,
      veWholesaleUnitUsd: 275,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 112,
      prepAndPackagingEur: 22,
      shippingAllocationEsEur: 12,
      shippingAllocationVeUsd: 48,
      supplierCode: 'PACK-JWL-1KG',
      maxAllowedReductionEur: 60,
      minNetMarginFloorPct: 24,
    },
  },
  {
    sku: 'KB-BIZ-GROWTH-THERMAL',
    name: 'Pack KB Growth — 48 Termos Personalizados',
    collection: 'start_business',
    categoryLabel: 'KB Start Business',
    description: 'Escala tu marca con 48 termos térmicos, mejor tarifa unitaria mayorista, preparación en España y envío incluido.',
    imageUrl: '/src/assets/images/case_study_sublimation_1791739628959.jpg',
    variants: ['Surtido Mixto', 'Marca Propia Completa', 'Edición Corporativa'],
    unitLabel: 'pack (48 termos)',
    minWholesaleQty: 1,
    packUnits: 48,
    packTier: 'KB Growth',
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: null,
      esWholesaleUnitEur: 588, // 12.25 EUR/termo
      veWholesaleUnitUsd: 636, // 13.25 USD/termo
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 249.6,
      prepAndPackagingEur: 68,
      shippingAllocationEsEur: 32,
      shippingAllocationVeUsd: 145,
      supplierCode: 'PACK-THM-48',
      maxAllowedReductionEur: 240,
      minNetMarginFloorPct: 21,
    },
  },
  {
    sku: 'KB-BIZ-GROWTH-JEWELRY',
    name: 'Pack KB Growth — 2 kg de Bisutería Acero 316L',
    collection: 'start_business',
    categoryLabel: 'KB Start Business',
    description: 'Lote intermedio de 2 kg con variedad ampliada de collares, pulseras y pendientes listos para venta directa o marca propia.',
    imageUrl: '/src/assets/images/case_study_branding_1791738090225.jpg',
    variants: ['Mix Dorado & Plata', 'Marca Propia', 'Edición Navidad'],
    unitLabel: 'pack (2 kg)',
    minWholesaleQty: 1,
    packUnits: 2,
    packTier: 'KB Growth',
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: null,
      esWholesaleUnitEur: 460,
      veWholesaleUnitUsd: 515,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 215,
      prepAndPackagingEur: 40,
      shippingAllocationEsEur: 18,
      shippingAllocationVeUsd: 82,
      supplierCode: 'PACK-JWL-2KG',
      maxAllowedReductionEur: 120,
      minNetMarginFloorPct: 23,
    },
  },
  {
    sku: 'KB-BIZ-PRO-THERMAL',
    name: 'Pack KB Pro — 72 Termos Personalizados',
    collection: 'start_business',
    categoryLabel: 'KB Start Business',
    description: 'Nuestra tarifa mayorista más competitiva para distribuidores, tiendas y campañas de temporada. Preparado y enviado desde España.',
    imageUrl: '/src/assets/images/hero_sublimacion_textil_1791750133160.jpg',
    variants: ['Surtido Completo', 'Marca Propia VIP', 'Campaña Corporativa'],
    unitLabel: 'pack (72 termos)',
    minWholesaleQty: 1,
    packUnits: 72,
    packTier: 'KB Pro',
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: null,
      esWholesaleUnitEur: 828, // 11.50 EUR/termo
      veWholesaleUnitUsd: 900, // 12.50 USD/termo
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 360,
      prepAndPackagingEur: 96,
      shippingAllocationEsEur: 45,
      shippingAllocationVeUsd: 210,
      supplierCode: 'PACK-THM-72',
      maxAllowedReductionEur: 360,
      minNetMarginFloorPct: 20,
    },
  },
  {
    sku: 'KB-BIZ-PRO-JEWELRY',
    name: 'Pack KB Pro — 3 kg de Bisutería Acero 316L',
    collection: 'start_business',
    categoryLabel: 'KB Start Business',
    description: 'Lote profesional de 3 kg para tiendas consolidadas y lanzamientos de colección completa con envío incluido.',
    imageUrl: '/src/assets/images/case_study_branding_1791738090225.jpg',
    variants: ['Colección Completa', 'Marca Propia VIP'],
    unitLabel: 'pack (3 kg)',
    minWholesaleQty: 1,
    packUnits: 3,
    packTier: 'KB Pro',
    christmasFeatured: true,
    publicPrices: {
      esIndividualEur: null,
      esWholesaleUnitEur: 660,
      veWholesaleUnitUsd: 735,
      esFreeShippingEligible: true,
      veFreeShippingEligible: true,
    },
    _privateFinancials: {
      acquisitionCostEur: 310,
      prepAndPackagingEur: 56,
      shippingAllocationEsEur: 24,
      shippingAllocationVeUsd: 112,
      supplierCode: 'PACK-JWL-3KG',
      maxAllowedReductionEur: 180,
      minNetMarginFloorPct: 22,
    },
  },
];

// ============================================================================
// IN-MEMORY GUEST SUPPORT TICKETS & DIGITAL TEST ORDERS STORE
// (For guest tickets without login + Stripe test-mode download links)
// ============================================================================
interface GuestSupportTicket {
  reference: string;
  lookupCodeHash: string;
  clientName: string;
  clientContactMasked: string;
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
}

const GUEST_TICKETS_STORE = new Map<string, GuestSupportTicket>();

// Simple rate limiter per IP (anti-spam protection)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: Request, maxPerWindow = 15, windowMs = 60_000): boolean {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxPerWindow) return false;
  entry.count += 1;
  return true;
}

function hashSecret(input: string): string {
  return crypto.createHmac('sha256', SERVER_SIGNING_SECRET).update(input).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Verify Firebase ID Token on server without Admin SDK IAM dependency
interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
}

async function verifyFirebaseBearerToken(req: Request): Promise<VerifiedUser | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || !firebaseApiKey) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const u = data.users?.[0];
    if (!u || !u.localId || !u.email) return null;
    const emailLower = u.email.toLowerCase();
    return {
      uid: u.localId,
      email: emailLower,
      emailVerified: Boolean(u.emailVerified),
      isAdmin: Boolean(u.emailVerified) && AUTHORIZED_FINANCE_ADMINS.includes(emailLower),
    };
  } catch {
    return null;
  }
}

async function requireFinanceAdmin(req: Request, res: Response, next: NextFunction) {
  const user = await verifyFirebaseBearerToken(req);
  if (!user || !user.isAdmin) {
    res.status(403).json({ error: 'Acceso denegado. Se requiere autorización de administración KB.' });
    return;
  }
  (req as Request & { kbUser?: VerifiedUser }).kbUser = user;
  next();
}

// Strip ALL private financial data before sending public catalog
function serializePublicProduct(item: PrivateProductRecord) {
  return {
    sku: item.sku,
    name: item.name,
    collection: item.collection,
    categoryLabel: item.categoryLabel,
    description: item.description,
    imageUrl: item.imageUrl,
    variants: item.variants,
    unitLabel: item.unitLabel,
    minWholesaleQty: item.minWholesaleQty,
    christmasFeatured: item.christmasFeatured,
    packUnits: item.packUnits,
    packTier: item.packTier,
    prices: {
      esIndividualEur: item.publicPrices.esIndividualEur,
      esWholesaleUnitEur: item.publicPrices.esWholesaleUnitEur,
      veWholesaleUnitUsd: item.publicPrices.veWholesaleUnitUsd,
      esFreeShippingEligible: item.publicPrices.esFreeShippingEligible,
      veFreeShippingEligible: item.publicPrices.veFreeShippingEligible,
    },
  };
}

// Evaluate financial floor strictly on server
function evaluatePriceViability(
  record: PrivateProductRecord,
  proposedEsWholesaleEur: number,
  proposedVeWholesaleUsd: number
) {
  const fin = record._privateFinancials;
  const totalCostEsEur = fin.acquisitionCostEur + fin.prepAndPackagingEur + fin.shippingAllocationEsEur;
  const totalCostVeUsd = fin.acquisitionCostEur * 1.08 + fin.prepAndPackagingEur * 1.08 + fin.shippingAllocationVeUsd;

  const netProfitEsEur = Number((proposedEsWholesaleEur - totalCostEsEur).toFixed(2));
  const marginEsPct = proposedEsWholesaleEur > 0 ? Number(((netProfitEsEur / proposedEsWholesaleEur) * 100).toFixed(1)) : -100;

  const netProfitVeUsd = Number((proposedVeWholesaleUsd - totalCostVeUsd).toFixed(2));
  const marginVePct = proposedVeWholesaleUsd > 0 ? Number(((netProfitVeUsd / proposedVeWholesaleUsd) * 100).toFixed(1)) : -100;

  const reductionFromCurrentEs = Number((record.publicPrices.esWholesaleUnitEur - proposedEsWholesaleEur).toFixed(2));
  const reductionFromCurrentVe = Number((record.publicPrices.veWholesaleUnitUsd - proposedVeWholesaleUsd).toFixed(2));

  const isLossEs = netProfitEsEur <= 0 || marginEsPct < fin.minNetMarginFloorPct;
  const isLossVe = netProfitVeUsd <= 0 || marginVePct < fin.minNetMarginFloorPct;
  const exceedsReductionPolicy =
    reductionFromCurrentEs > fin.maxAllowedReductionEur || reductionFromCurrentVe > fin.maxAllowedReductionEur;

  return {
    sku: record.sku,
    name: record.name,
    collection: record.collection,
    supplierCode: fin.supplierCode,
    totalCostEsEur: Number(totalCostEsEur.toFixed(2)),
    totalCostVeUsd: Number(totalCostVeUsd.toFixed(2)),
    proposedEsWholesaleEur,
    proposedVeWholesaleUsd,
    netProfitEsEur,
    marginEsPct,
    netProfitVeUsd,
    marginVePct,
    minNetMarginFloorPct: fin.minNetMarginFloorPct,
    maxAllowedReductionEur: fin.maxAllowedReductionEur,
    approved: !isLossEs && !isLossVe && !exceedsReductionPolicy,
    reasons: [
      ...(isLossEs ? [`España por debajo del margen mínimo (${fin.minNetMarginFloorPct}%) o genera pérdida.`] : []),
      ...(isLossVe ? [`Venezuela por debajo del margen mínimo (${fin.minNetMarginFloorPct}%) o genera pérdida.`] : []),
      ...(exceedsReductionPolicy
        ? [`La reducción supera el tope estratégico de ${fin.maxAllowedReductionEur} EUR equivalentes.`]
        : []),
    ],
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Raw body capture for Stripe webhook signature validation
  app.use(
    '/api/webhooks/stripe',
    express.raw({ type: 'application/json' })
  );
  app.use(express.json({ limit: '1mb' }));

  // ==========================================================================
  // 1. SEO ROUTES: robots.txt & sitemap.xml
  // ==========================================================================
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /panel-tecnico',
        'Disallow: /acceso',
        'Disallow: /api/admin',
        'Disallow: /api/private',
        'Disallow: /api/downloads',
        'Disallow: /presupuestos',
        `Sitemap: ${CANONICAL_BASE}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (_req, res) => {
    const publicRoutes = [
      { loc: '/', priority: '1.0', changefreq: 'weekly' },
      { loc: '/catalogo', priority: '0.9', changefreq: 'weekly' },
      { loc: '/termos', priority: '0.9', changefreq: 'weekly' },
      { loc: '/bisuteria', priority: '0.9', changefreq: 'weekly' },
      { loc: '/emprender-espana', priority: '0.9', changefreq: 'weekly' },
      { loc: '/emprender-venezuela', priority: '0.9', changefreq: 'weekly' },
      { loc: '/navidad', priority: '0.8', changefreq: 'weekly' },
      { loc: '/identidad-visual', priority: '0.8', changefreq: 'monthly' },
      { loc: '/portafolio-creativo', priority: '0.8', changefreq: 'monthly' },
      { loc: '/desarrollo-web', priority: '0.8', changefreq: 'monthly' },
      { loc: '/portafolio-web', priority: '0.9', changefreq: 'monthly' },
      { loc: '/software', priority: '0.8', changefreq: 'monthly' },
      { loc: '/portafolio-tecnologico', priority: '0.9', changefreq: 'monthly' },
      { loc: '/microaplicaciones', priority: '0.9', changefreq: 'monthly' },
      { loc: '/crm', priority: '0.8', changefreq: 'monthly' },
      { loc: '/automatizaciones', priority: '0.8', changefreq: 'monthly' },
      { loc: '/talleres-formacion', priority: '0.8', changefreq: 'weekly' },
      { loc: '/guias-interactivas', priority: '0.9', changefreq: 'weekly' },
      { loc: '/soporte', priority: '0.9', changefreq: 'monthly' },
      { loc: '/contacto', priority: '0.7', changefreq: 'monthly' },
    ];
    const lastmod = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes
  .map(
    (r) => `  <url>
    <loc>${CANONICAL_BASE}${r.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // ==========================================================================
  // 2. PUBLIC CATALOG API (ZERO PRIVATE FINANCIAL DATA)
  // ==========================================================================
  app.get('/api/catalog/public', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      markets: {
        ES: {
          code: 'ES',
          label: 'España',
          currency: 'EUR',
          symbol: '€',
          individualEnabled: true,
          wholesaleEnabled: true,
          shippingNote: 'Envío incluido en pedidos mayoristas elegibles en península.',
        },
        VE: {
          code: 'VE',
          label: 'Venezuela',
          currency: 'USD',
          symbol: '$',
          individualEnabled: false,
          wholesaleEnabled: true,
          shippingNote: 'Tarifas mayoristas especiales de captación. Productos adquiridos, preparados y enviados desde España con envío incluido en pedidos mayoristas elegibles.',
        },
        INTL: {
          code: 'INTL',
          label: 'Otros países',
          currency: 'CUSTOM',
          symbol: '',
          individualEnabled: false,
          wholesaleEnabled: false,
          shippingNote: 'Presupuesto personalizado según destino, volumen y modalidad logística.',
        },
      },
      products: PRIVATE_CATALOG_STORE.map(serializePublicProduct),
    });
  });

  // ==========================================================================
  // 3. PRIVATE FINANCIAL ENGINE & PRICE VALIDATION (ADMIN ONLY - SERVER ONLY)
  // ==========================================================================
  app.get('/api/admin/finance/overview', requireFinanceAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const analysis = PRIVATE_CATALOG_STORE.map((item) =>
      evaluatePriceViability(item, item.publicPrices.esWholesaleUnitEur, item.publicPrices.veWholesaleUnitUsd)
    );
    res.json({
      confidential: true,
      note: 'Información financiera estrictamente confidencial de KB Taller Creativo. Nunca se expone en el cliente público.',
      items: analysis,
    });
  });

  app.post('/api/admin/finance/validate-price', requireFinanceAdmin, (req, res) => {
    const { sku, proposedEsWholesaleEur, proposedVeWholesaleUsd, applyUpdate } = req.body || {};
    const record = PRIVATE_CATALOG_STORE.find((p) => p.sku === String(sku || ''));
    if (!record) {
      res.status(404).json({ error: 'SKU no encontrado.' });
      return;
    }

    const esPrice = Number(proposedEsWholesaleEur);
    const vePrice = Number(proposedVeWholesaleUsd);
    if (!Number.isFinite(esPrice) || !Number.isFinite(vePrice) || esPrice <= 0 || vePrice <= 0) {
      res.status(400).json({ error: 'Los precios propuestos deben ser números positivos válidos.' });
      return;
    }

    const evaluation = evaluatePriceViability(record, esPrice, vePrice);

    if (applyUpdate) {
      if (!evaluation.approved) {
        res.status(422).json({
          error: 'Tarifa rechazada por protección financiera del servidor: no se permiten precios con pérdida o fuera de margen.',
          evaluation,
        });
        return;
      }
      record.publicPrices.esWholesaleUnitEur = esPrice;
      record.publicPrices.veWholesaleUnitUsd = vePrice;
    }

    res.json({
      updated: Boolean(applyUpdate && evaluation.approved),
      evaluation,
    });
  });

  // ==========================================================================
  // 4. KB SOPORTE — GUEST TICKET SUBMISSION & SECURE LOOKUP
  // ==========================================================================
  app.post('/api/support/tickets', (req, res) => {
    if (!checkRateLimit(req, 10, 60_000)) {
      res.status(429).json({ error: 'Demasiadas solicitudes. Intenta nuevamente en un minuto.' });
      return;
    }

    const { clientName, clientEmail, clientPhone, serviceType, deviceInfo, description, priority, honeypot } = req.body || {};
    if (honeypot && String(honeypot).trim().length > 0) {
      res.status(400).json({ error: 'Solicitud inválida.' });
      return;
    }

    const nameClean = String(clientName || '').trim().slice(0, 100);
    const descClean = String(description || '').trim().slice(0, 1500);
    const serviceClean = String(serviceType || '').trim().slice(0, 80);
    const deviceClean = String(deviceInfo || '').trim().slice(0, 160);
    const emailClean = String(clientEmail || '').trim().slice(0, 160);
    const phoneClean = String(clientPhone || '').trim().slice(0, 32);

    if (nameClean.length < 2 || descClean.length < 8 || serviceClean.length < 2) {
      res.status(400).json({ error: 'Completa tu nombre, tipo de asistencia y una descripción clara del problema.' });
      return;
    }

    const allowedPriorities = ['baja', 'media', 'alta', 'emergencia'] as const;
    const validPriority = allowedPriorities.includes(priority) ? priority : 'media';

    const year = new Date().getFullYear();
    const randRef = crypto.randomBytes(3).toString('hex').toUpperCase();
    const reference = `KB-SUP-${year}-${randRef}`;
    const lookupCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const nowIso = new Date().toISOString();

    const maskedContact = emailClean
      ? emailClean.replace(/(^.).+(@.*$)/, '$1***$2')
      : phoneClean
        ? `***${phoneClean.slice(-4)}`
        : 'Registrado';

    const ticket: GuestSupportTicket = {
      reference,
      lookupCodeHash: hashSecret(`${reference}:${lookupCode}`),
      clientName: nameClean,
      clientContactMasked: maskedContact,
      serviceType: serviceClean,
      deviceInfo: deviceClean || 'No especificado',
      description: descClean,
      priority: validPriority,
      status: 'recibido',
      assignedTo: 'Pendiente de asignación',
      diagnosis: '',
      warrantyInfo: 'Sujeto a evaluación técnica KB Soporte',
      hoursLogged: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    GUEST_TICKETS_STORE.set(reference, ticket);

    res.status(201).json({
      reference,
      lookupCode,
      status: ticket.status,
      createdAt: nowIso,
      externalBridgeConfigured: Boolean(process.env.KB_SOPORTE_API_URL),
    });
  });

  app.post('/api/support/tickets/lookup', (req, res) => {
    if (!checkRateLimit(req, 20, 60_000)) {
      res.status(429).json({ error: 'Demasiadas consultas. Espera un momento.' });
      return;
    }
    const reference = String(req.body?.reference || '').trim().toUpperCase();
    const lookupCode = String(req.body?.lookupCode || '').trim().toUpperCase();
    if (!reference || !lookupCode) {
      res.status(400).json({ error: 'Indica la referencia del ticket y tu código de verificación.' });
      return;
    }

    const found = GUEST_TICKETS_STORE.get(reference);
    if (!found) {
      res.status(404).json({ error: 'Ticket no encontrado o código incorrecto.' });
      return;
    }

    const expectedHash = hashSecret(`${reference}:${lookupCode}`);
    if (!safeEqualHex(found.lookupCodeHash, expectedHash)) {
      res.status(403).json({ error: 'Ticket no encontrado o código incorrecto.' });
      return;
    }

    res.json({
      reference: found.reference,
      clientName: found.clientName,
      serviceType: found.serviceType,
      deviceInfo: found.deviceInfo,
      priority: found.priority,
      status: found.status,
      assignedTo: found.assignedTo,
      diagnosis: found.diagnosis || 'En revisión por nuestro equipo técnico.',
      warrantyInfo: found.warrantyInfo,
      hoursLogged: found.hoursLogged,
      createdAt: found.createdAt,
      updatedAt: found.updatedAt,
    });
  });

  app.get('/api/admin/support/guest-tickets', requireFinanceAdmin, (_req, res) => {
    res.json({
      tickets: Array.from(GUEST_TICKETS_STORE.values()).map(({ lookupCodeHash: _omit, ...safe }) => safe),
    });
  });

  app.patch('/api/admin/support/guest-tickets/:reference', requireFinanceAdmin, (req, res) => {
    const reference = String(req.params.reference || '').toUpperCase();
    const found = GUEST_TICKETS_STORE.get(reference);
    if (!found) {
      res.status(404).json({ error: 'Ticket no encontrado.' });
      return;
    }
    const { status, assignedTo, diagnosis, warrantyInfo, hoursLogged, priority } = req.body || {};
    if (status) found.status = status;
    if (assignedTo !== undefined) found.assignedTo = String(assignedTo).slice(0, 80);
    if (diagnosis !== undefined) found.diagnosis = String(diagnosis).slice(0, 1500);
    if (warrantyInfo !== undefined) found.warrantyInfo = String(warrantyInfo).slice(0, 200);
    if (hoursLogged !== undefined && Number.isFinite(Number(hoursLogged))) found.hoursLogged = Math.max(0, Number(hoursLogged));
    if (priority) found.priority = priority;
    found.updatedAt = new Date().toISOString();
    res.json({ updated: true, reference: found.reference, status: found.status });
  });

  // ==========================================================================
  // 5. MODULAR PAYMENTS (STRIPE, PAYPAL, BINANCE PAY) & PROTECTED DOWNLOADS
  // ==========================================================================
  app.get('/api/payments/providers', (_req, res) => {
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
    const paypalConfigured = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
    const binanceConfigured = Boolean(process.env.BINANCE_PAY_API_KEY && process.env.BINANCE_PAY_SECRET_KEY);

    res.json({
      liveChargesEnabled: false, // Safety gate until explicitly activated by KB direction
      providers: [
        {
          id: 'stripe',
          name: 'Stripe',
          configured: stripeConfigured,
          sandboxAvailable: true,
          liveChargesEnabled: false,
          description: 'Tarjeta y Apple/Google Pay con verificación por webhook firmado.',
        },
        {
          id: 'paypal',
          name: 'PayPal',
          configured: paypalConfigured,
          sandboxAvailable: true,
          liveChargesEnabled: false,
          description: 'Pago internacional mediante orden verificada en servidor.',
        },
        {
          id: 'binance_pay',
          name: 'Binance Pay',
          configured: binanceConfigured,
          sandboxAvailable: true,
          liveChargesEnabled: false,
          description: 'Pago digital para clientes internacionales previa verificación de webhook.',
        },
      ],
    });
  });

  app.get('/api/guides/payment-status', (_req, res) => {
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
    const paypalConfigured = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
    const binanceConfigured = Boolean(process.env.BINANCE_PAY_API_KEY && process.env.BINANCE_PAY_SECRET_KEY);
    res.json({
      provider: 'Stripe · PayPal · Binance Pay (Modular)',
      mode: stripeConfigured || paypalConfigured || binanceConfigured ? 'credentials_detected' : 'test_sandbox',
      liveChargesEnabled: false,
      message:
        'Pasarelas modulares (Stripe, PayPal y Binance Pay) preparadas en entorno de pruebas. Los cobros reales permanecen desactivados hasta configurar credenciales oficiales.',
    });
  });

  app.post('/api/checkout/guides', (req, res) => {
    if (!checkRateLimit(req, 15, 60_000)) {
      res.status(429).json({ error: 'Demasiadas solicitudes.' });
      return;
    }
    const { items, customerName, customerEmail, provider } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'El carrito digital está vacío.' });
      return;
    }

    const allowedProviders: Record<string, string> = {
      stripe: 'Stripe Sandbox',
      paypal: 'PayPal Sandbox',
      binance_pay: 'Binance Pay Sandbox',
    };
    const chosenProvider = allowedProviders[String(provider || 'stripe')] ? String(provider || 'stripe') : 'stripe';

    // Exact official guide pricing verification on server (3.00 EUR each, 6.00 EUR both — no unauthorized discounts)
    const officialGuidePricesEur: Record<string, number> = {
      'kb-guia-001': 3.0,
      'kb-guia-002': 3.0,
    };

    const verifiedTotalEur = items.slice(0, 10).reduce((sum: number, it: { slug?: string; priceEur?: number }) => {
      const s = String(it.slug || '').toLowerCase();
      const price = officialGuidePricesEur[s] ?? Math.max(0, Number(it.priceEur || 0));
      return sum + price;
    }, 0);

    const orderRef = `KB-LIB-TEST-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const expiresAt = Date.now() + 15 * 60 * 1000;

    const signedDownloads = items.slice(0, 10).map((it: { slug?: string; title?: string }) => {
      const slug = String(it.slug || 'guia').replace(/[^a-zA-Z0-9_-]/g, '');
      const payload = `${orderRef}:${slug}:${expiresAt}`;
      const sig = hashSecret(payload).slice(0, 32);
      return {
        slug,
        title: String(it.title || slug).slice(0, 140),
        downloadUrl: `/api/downloads/${encodeURIComponent(slug)}?order=${encodeURIComponent(orderRef)}&exp=${expiresAt}&sig=${sig}`,
        expiresAt: new Date(expiresAt).toISOString(),
      };
    });

    res.json({
      mode: 'test_sandbox',
      provider: chosenProvider,
      providerLabel: allowedProviders[chosenProvider],
      liveChargeExecuted: false,
      verifiedTotalEur: Number(verifiedTotalEur.toFixed(2)),
      orderRef,
      customerName: String(customerName || 'Invitado').slice(0, 80),
      customerEmailMasked: customerEmail ? String(customerEmail).replace(/(^.).+(@.*$)/, '$1***$2') : null,
      downloads: signedDownloads,
      notice: `Flujo verificado en ${allowedProviders[chosenProvider]} por ${verifiedTotalEur.toFixed(2).replace('.', ',')} € (sin cobro real). Enlace temporal de descarga válido por 15 minutos.`,
    });
  });

  // Private Admin Discrepancy Report for KB Soporte Rates (§20)
  app.get('/api/admin/support/rates-audit', requireFinanceAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      auditedAt: new Date().toISOString(),
      status: 'pending_official_table_import',
      summary:
        'El enlace privado interno de tarifas de soporte técnico no es accesible directamente desde este entorno de despliegue. Para evitar tarifas duplicadas o inventadas, se han retirado todos los importes genéricos en /soporte.',
      discrepanciesChecked: [
        { serviceId: 'SUP-REMOTO', label: 'Soporte técnico remoto', action: 'Sin importe genérico; requiere tarifa oficial aprobada.' },
        { serviceId: 'SUP-DIAG', label: 'Diagnóstico de equipo y rendimiento', action: 'Sin importe genérico; requiere tarifa oficial aprobada.' },
        { serviceId: 'SUP-SOFT', label: 'Instalación de software autorizado', action: 'Sin importe genérico; requiere tarifa oficial aprobada.' },
        { serviceId: 'SUP-REDES', label: 'Configuración de redes, módems y routers', action: 'Sin importe genérico; requiere tarifa oficial aprobada.' },
        { serviceId: 'SUP-EMERG', label: 'Emergencia técnica por videollamada', action: 'Sin importe genérico; requiere tarifa oficial aprobada.' },
        { serviceId: 'SUP-PLANES', label: 'Suscripciones y mantenimiento preventivo', action: 'Modalidad presupuesto hasta importar la tabla oficial.' },
      ],
      nextStep:
        'Importar o pegar el archivo JSON/CSV de tarifas originales de KB Soporte para publicar cada importe diferenciado con su duración y moneda exacta.',
    });
  });

  // Signed Stripe Webhook Skeleton (validates HMAC signature when secret configured)
  app.post('/api/webhooks/stripe', (req, res) => {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      res.status(503).json({
        received: false,
        mode: 'unconfigured',
        message: 'STRIPE_WEBHOOK_SECRET no configurado aún. Ningún cobro real está activo.',
      });
      return;
    }

    const sigHeader = String(req.headers['stripe-signature'] || '');
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
    const parts = Object.fromEntries(
      sigHeader.split(',').map((kv) => {
        const [k, v] = kv.split('=');
        return [k, v];
      })
    );
    if (!parts.t || !parts.v1 || !rawBody) {
      res.status(400).json({ error: 'Firma de webhook inválida.' });
      return;
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(`${parts.t}.${rawBody}`)
      .digest('hex');

    if (!safeEqualHex(expected, parts.v1)) {
      res.status(400).json({ error: 'Verificación criptográfica de firma fallida.' });
      return;
    }

    res.json({ received: true, verified: true });
  });

  // Protected temporary download endpoint with strict path confinement
  app.get('/api/downloads/:slug', (req, res) => {
    const slug = String(req.params.slug || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const order = String(req.query.order || '');
    const exp = Number(req.query.exp || 0);
    const sig = String(req.query.sig || '');

    if (!slug || !order || !exp || !sig || Date.now() > exp) {
      res.status(403).json({ error: 'Enlace de descarga expirado o no autorizado.' });
      return;
    }

    const expectedSig = hashSecret(`${order}:${slug}:${exp}`).slice(0, 32);
    if (!safeEqualHex(expectedSig, sig)) {
      res.status(403).json({ error: 'Firma de descarga inválida.' });
      return;
    }

    const privateBaseDir = path.resolve(__dirname, 'private_storage', 'guides');
    const targetFile = path.resolve(privateBaseDir, `${slug}.pdf`);

    if (!targetFile.startsWith(privateBaseDir + path.sep)) {
      res.status(400).json({ error: 'Ruta inválida.' });
      return;
    }

    if (fs.existsSync(targetFile)) {
      res.download(targetFile, `${slug}.pdf`);
      return;
    }

    // If full PDF file hasn't been uploaded to private_storage/guides yet, return clear status
    res.status(200).json({
      authorized: true,
      orderRef: order,
      guideSlug: slug,
      expiresAt: new Date(exp).toISOString(),
      storageStatus: 'pending_file_upload',
      message:
        'Tu enlace temporal está verificado correctamente. El archivo completo PDF se servirá automáticamente en cuanto KB Taller Creativo suba el recurso a private_storage/guides/.',
    });
  });

  // ==========================================================================
  // 6. FRONTEND SERVING (VITE MIDDLEWARE IN DEV / STATIC DIST IN PROD)
  // ==========================================================================
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KB Taller Creativo server running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

startServer();
