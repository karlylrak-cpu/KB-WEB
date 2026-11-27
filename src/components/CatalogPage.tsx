import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Rocket,
  ZoomIn,
  Plus,
  Minus,
  Check,
  Calculator,
  Sparkles,
  ArrowLeft,
  Truck,
  Globe2,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import { useApp } from '../context/AppContext.tsx';
import { ChristmasRibbon3D } from './ChristmasRibbon3D.tsx';
import { trackKbEvent } from '../utils/analytics.ts';

type CatalogMode = 'comprar' | 'emprender';
type MarketCode = 'ES' | 'VE' | 'INTL';
type CollectionFilter = 'all' | 'thermal' | 'jewelry' | 'start_business' | 'navidad';
type BrandOption = 'Con marca KB' | 'Sin marca KB' | 'Con mi propia marca';
type PersonalizationOption = 'Estándar' | 'Grabado Láser' | 'Sublimación' | 'Empaque Regalo';

interface PublicCatalogProduct {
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
  prices: {
    esIndividualEur: number | null;
    esWholesaleUnitEur: number;
    veWholesaleUnitUsd: number;
    esFreeShippingEligible: boolean;
    veFreeShippingEligible: boolean;
  };
}

const VARIANT_SWATCH_COLORS: Record<string, string> = {
  'Negro Carbón': '#171717',
  'Negro Mate': '#1F1F1F',
  'Grafito Oscuro': '#374151',
  'Blanco Marfil': '#F7F4EE',
  'Arena Marfil': '#ECE5D5',
  'Blanco Perla': '#F9FAFB',
  'Turquesa KB': '#28D6BF',
  'Acero Cepillado': '#9CA3AF',
  'Acero Plata': '#CBD5E1',
  'Plata Pulida': '#D1D5DB',
  'Plata Brillo': '#E2E8F0',
  'Verde Oliva': '#556B2F',
  'Rosa Empolvado': '#D78A9C',
  'Dorado Cálido': '#D4AF6A',
  'Dorado 18K PVD': '#C9A24B',
  'Oro Rosa': '#D89B8B',
};

const BRAND_OPTIONS: BrandOption[] = ['Con marca KB', 'Sin marca KB', 'Con mi propia marca'];
const PERSONALIZATION_OPTIONS: PersonalizationOption[] = [
  'Estándar',
  'Grabado Láser',
  'Sublimación',
  'Empaque Regalo',
];

export const CatalogPage: React.FC = () => {
  const {
    currentPath,
    queryParams,
    navigate,
    addToGlobalCart,
    openZoom,
    buildWhatsAppUrl,
  } = useApp();

  const deriveInitialMode = (): CatalogMode =>
    currentPath === '/emprender-espana' ||
    currentPath === '/emprender-venezuela' ||
    queryParams.get('mode') === 'emprender'
      ? 'emprender'
      : 'comprar';

  const deriveInitialMarket = (): MarketCode =>
    currentPath === '/emprender-venezuela' || queryParams.get('market') === 'VE' ? 'VE' : 'ES';

  const deriveInitialCollection = (): CollectionFilter => {
    if (currentPath === '/navidad') return 'navidad';
    if (currentPath === '/termos') return 'thermal';
    if (currentPath === '/bisuteria') return 'jewelry';
    return 'all';
  };

  const [mode, setMode] = useState<CatalogMode>(deriveInitialMode);
  const [market, setMarket] = useState<MarketCode>(deriveInitialMarket);
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>(deriveInitialCollection);
  const [products, setProducts] = useState<PublicCatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Interactive Visual Variant Picker state (ZERO dropdowns!)
  const [selectedSku, setSelectedSku] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<BrandOption>('Con marca KB');
  const [selectedPersonalization, setSelectedPersonalization] =
    useState<PersonalizationOption>('Estándar');
  const [customNote, setCustomNote] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Collapsible Entrepreneur Simulator
  const [showSimulator, setShowSimulator] = useState(false);
  const [simPackSku, setSimPackSku] = useState('KB-BIZ-START-THERMAL');
  const [simRetailPrice, setSimRetailPrice] = useState(24);

  useEffect(() => {
    setMode(deriveInitialMode());
    setMarket(deriveInitialMarket());
    setCollectionFilter(deriveInitialCollection());
  }, [currentPath, queryParams]);

  // Load sanitized public catalog from backend + published Firestore overrides
  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/catalog/public');
        const data = await res.json();
        let list: PublicCatalogProduct[] = Array.isArray(data.products) ? data.products : [];

        try {
          const snap = await getDocs(
            query(collection(db, 'catalog_products'), where('status', '==', 'published'))
          );
          snap.forEach((docSnap) => {
            const d = docSnap.data();
            const sku = String(d.sku || docSnap.id);
            const existingIdx = list.findIndex((p) => p.sku === sku);
            const mapped: PublicCatalogProduct = {
              sku,
              name: String(d.name || sku),
              collection: (d.collection as PublicCatalogProduct['collection']) || 'thermal',
              categoryLabel:
                d.collection === 'jewelry'
                  ? 'KB Jewelry Collection'
                  : d.collection === 'start_business'
                    ? 'KB Start Business'
                    : 'KB Thermal Collection',
              description: String(d.description || ''),
              imageUrl: String(
                d.imageUrl || '/src/assets/images/portfolio_cups_bottles_1791837879499.jpg'
              ),
              variants:
                Array.isArray(d.variants) && d.variants.length > 0
                  ? d.variants.map(String)
                  : ['Estándar KB'],
              unitLabel: String(d.unitLabel || 'unidad'),
              minWholesaleQty: Number(d.minWholesaleQty || 24),
              christmasFeatured: Boolean(d.christmasFeatured),
              prices: {
                esIndividualEur:
                  typeof d.priceEsIndividualEur === 'number' ? d.priceEsIndividualEur : null,
                esWholesaleUnitEur: Number(d.priceEsWholesaleEur || 0),
                veWholesaleUnitUsd: Number(d.priceVeWholesaleUsd || 0),
                esFreeShippingEligible: true,
                veFreeShippingEligible: true,
              },
            };
            if (existingIdx >= 0) list[existingIdx] = { ...list[existingIdx], ...mapped };
            else list = [mapped, ...list];
          });
        } catch {
          // fallback cleanly to public API catalog
        }

        if (active) {
          setProducts(list);
          if (list.length > 0) {
            setSelectedSku((prev) => prev || list[0].sku);
          }
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (mode === 'comprar' && p.collection === 'start_business') return false;
      if (collectionFilter === 'navidad') return p.christmasFeatured;
      if (collectionFilter !== 'all') return p.collection === collectionFilter;
      return true;
    });
  }, [products, mode, collectionFilter]);

  const activeProduct = useMemo(() => {
    return (
      filteredProducts.find((p) => p.sku === selectedSku) ||
      filteredProducts[0] ||
      products[0] ||
      null
    );
  }, [filteredProducts, products, selectedSku]);

  // Sync variant & minimum quantity smoothly when product or mode changes
  useEffect(() => {
    if (!activeProduct) return;
    setSelectedVariant(activeProduct.variants[0] || 'Estándar KB');
    const minQ =
      mode === 'emprender' && activeProduct.collection !== 'start_business'
        ? activeProduct.minWholesaleQty
        : 1;
    setQuantity(minQ);
  }, [activeProduct?.sku, mode]);

  const getDisplayPrice = (product: PublicCatalogProduct) => {
    if (market === 'INTL') return { value: null, currency: 'CUSTOM' as const, label: 'Presupuesto' };
    if (market === 'VE') {
      return {
        value: product.prices.veWholesaleUnitUsd,
        currency: 'USD' as const,
        label: `$${product.prices.veWholesaleUnitUsd.toFixed(2)}`,
      };
    }
    if (mode === 'comprar' && product.prices.esIndividualEur !== null) {
      return {
        value: product.prices.esIndividualEur,
        currency: 'EUR' as const,
        label: `${product.prices.esIndividualEur.toFixed(2).replace('.', ',')} €`,
      };
    }
    return {
      value: product.prices.esWholesaleUnitEur,
      currency: 'EUR' as const,
      label: `${product.prices.esWholesaleUnitEur.toFixed(2).replace('.', ',')} €`,
    };
  };

  const handleSelectProductCard = (product: PublicCatalogProduct) => {
    setSelectedSku(product.sku);
    trackKbEvent('view_product', { sku: product.sku, collection: product.collection, mode, market });
  };

  const handleAddActiveToCart = () => {
    if (!activeProduct) return;
    const priceInfo = getDisplayPrice(activeProduct);
    addToGlobalCart({
      sku: activeProduct.sku,
      name: activeProduct.name,
      kind: mode === 'emprender' || activeProduct.collection === 'start_business' ? 'wholesale' : 'physical',
      imageUrl: activeProduct.imageUrl,
      variant: `${selectedVariant}${selectedPersonalization !== 'Estándar' ? ` · ${selectedPersonalization}` : ''}`,
      brandOption: selectedBrand,
      personalizationNote: customNote.trim() || undefined,
      quantity,
      unitPrice: priceInfo.value,
      currency: priceInfo.currency,
      quoteOnly: market === 'INTL',
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleSwitchMode = (nextMode: CatalogMode) => {
    setMode(nextMode);
    if (nextMode === 'comprar' && market === 'VE') setMarket('ES');
    if (nextMode === 'emprender') trackKbEvent('wholesale_inquiry', { market });
  };

  const handleSwitchMarket = (nextMarket: MarketCode) => {
    setMarket(nextMarket);
    if (nextMarket === 'VE') setMode('emprender');
  };

  // Client-facing commercial resale simulator (NEVER reveals KB internal costs)
  const wholesalePacks = products.filter((p) => p.collection === 'start_business');
  const simPack = wholesalePacks.find((p) => p.sku === simPackSku) || wholesalePacks[0];
  const simPackCost =
    simPack && market === 'VE'
      ? simPack.prices.veWholesaleUnitUsd
      : simPack
        ? simPack.prices.esWholesaleUnitEur
        : 0;
  const simUnits = simPack?.packUnits || 24;
  const simRevenue = simUnits > 1 ? simUnits * simRetailPrice : simPackCost * 2.1;
  const simEstGain = Math.max(0, simRevenue - simPackCost);

  const activePrice = activeProduct ? getDisplayPrice(activeProduct) : null;
  const minQty =
    activeProduct && mode === 'emprender' && activeProduct.collection !== 'start_business'
      ? activeProduct.minWholesaleQty
      : 1;

  return (
    <div className="pt-20 pb-16 min-h-screen bg-[#F7F4EE] text-[#171717]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Top Bar: Breadcrumb + Mode Switch + Market Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 mb-4 border-b border-black/8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-[#171717] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Inicio
            </button>
            <span aria-hidden="true" className="text-neutral-300">/</span>
            <h1 className="font-display-kb text-lg sm:text-2xl font-extrabold tracking-tight text-[#171717]">
              KB Personalizados &amp; Emprender
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dual Mode Segmented Control */}
            <div className="inline-flex p-1 rounded-xl bg-white border border-black/10">
              <button
                type="button"
                onClick={() => handleSwitchMode('comprar')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  mode === 'comprar' ? 'bg-[#171717] text-white' : 'text-neutral-600 hover:text-[#171717]'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Quiero comprar
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('emprender')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  mode === 'emprender'
                    ? 'bg-[#171717] text-[#28D6BF]'
                    : 'text-neutral-600 hover:text-[#171717]'
                }`}
              >
                <Rocket className="w-3.5 h-3.5" /> Quiero emprender
              </button>
            </div>

            {/* Market Selector Buttons (No Dropdown) */}
            <div className="inline-flex p-1 rounded-xl bg-white border border-black/10">
              {(
                [
                  { code: 'ES', label: 'España (€)' },
                  { code: 'VE', label: 'Venezuela ($)' },
                  { code: 'INTL', label: 'Otros países' },
                ] as const
              ).map((m) => (
                <button
                  key={m.code}
                  type="button"
                  onClick={() => handleSwitchMarket(m.code)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    market === m.code
                      ? 'bg-[#28D6BF] text-[#171717]'
                      : 'text-neutral-600 hover:text-[#171717]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Compact 3D Christmas Ribbon (Exclusively inside Catalog) */}
        <ChristmasRibbon3D
          onExploreGifts={() => {
            setMode('comprar');
            setCollectionFilter('navidad');
          }}
          onPersonalizeGift={() => {
            setMode('comprar');
            setSelectedPersonalization('Grabado Láser');
          }}
          onStartBusiness={() => {
            setMode('emprender');
            setCollectionFilter('start_business');
          }}
        />

        {/* Market Shipping & Conditions Note (Clean Unboxed Inline Strip) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 mb-5 px-1">
          <div className="flex items-center gap-2">
            {market === 'INTL' ? (
              <Globe2 className="w-4 h-4 text-[#28D6BF] shrink-0" />
            ) : (
              <Truck className="w-4 h-4 text-[#28D6BF] shrink-0" />
            )}
            <span>
              {market === 'ES'
                ? 'España (EUR): venta individual y mayorista · Envío incluido en pedidos mayoristas elegibles.'
                : market === 'VE'
                  ? 'Venezuela (USD): tarifas mayoristas especiales de captación · Adquiridos, preparados y enviados desde España con envío incluido en pedidos elegibles.'
                  : 'Otros países: presupuesto personalizado según volumen y destino.'}
            </span>
          </div>

          {mode === 'emprender' && (
            <button
              type="button"
              onClick={() => setShowSimulator((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] hover:text-[#20BEA8] cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5 text-[#28D6BF]" />
              <span>Simulador de reventa</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSimulator ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        {/* Collapsible Entrepreneur Resale Simulator (Expand on Demand) */}
        <AnimatePresence>
          {showSimulator && mode === 'emprender' && simPack && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-5"
            >
              <div className="p-4 rounded-2xl bg-[#171717] text-white grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5">
                  <p className="text-[11px] font-bold text-[#28D6BF] mb-1">
                    Simulador Comercial para Emprendedores (KB Start · Growth · Pro)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {wholesalePacks.map((pk) => (
                      <button
                        key={pk.sku}
                        type="button"
                        onClick={() => setSimPackSku(pk.sku)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                          simPack.sku === pk.sku
                            ? 'bg-[#28D6BF] text-[#171717] border-[#28D6BF]'
                            : 'bg-white/5 text-neutral-300 border-white/15'
                        }`}
                      >
                        {pk.packTier} · {pk.unitLabel.replace('pack ', '')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] text-neutral-300 mb-1">
                    Precio de reventa estimado ({market === 'VE' ? 'USD' : 'EUR'})
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={90}
                    value={simRetailPrice}
                    onChange={(e) => setSimRetailPrice(Number(e.target.value) || 20)}
                    className="w-full px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-sm font-bold text-white tabular-nums"
                  />
                </div>
                <div className="md:col-span-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/5">
                    <span className="text-neutral-400 block text-[10px]">Inversión Pack</span>
                    <strong className="text-base tabular-nums">
                      {market === 'VE' ? `$${simPackCost}` : `${simPackCost} €`}
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#28D6BF]/15 border border-[#28D6BF]/35">
                    <span className="text-[#28D6BF] block text-[10px]">Margen Bruto Est.</span>
                    <strong className="text-base text-[#28D6BF] tabular-nums">
                      {market === 'VE' ? `$${simEstGain.toFixed(0)}` : `${simEstGain.toFixed(0)} €`}
                    </strong>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collection Filter Tabs (Compact) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Todo el catálogo' },
                { id: 'thermal', label: 'KB Thermal Collection' },
                { id: 'jewelry', label: 'KB Jewelry Collection' },
                ...(mode === 'emprender' ? [{ id: 'start_business', label: 'Packs KB Start / Growth / Pro' }] : []),
                { id: 'navidad', label: 'Edición Navidad' },
              ] as Array<{ id: CollectionFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCollectionFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  collectionFilter === tab.id
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-white text-neutral-700 border-black/10 hover:border-[#28D6BF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-neutral-500 tabular-nums">
            {filteredProducts.length} referencias disponibles
          </span>
        </div>

        {/* COMPACT INTERACTIVE VISUAL CONFIGURATOR STAGE (ZERO DROPDOWNS!) */}
        {activeProduct && activePrice && (
          <div className="bg-white rounded-2xl border border-[#28D6BF]/35 shadow-sm p-4 sm:p-5 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* Left: Photo + Zoom + Real Thumbnail Strip */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <div className="relative h-[220px] sm:h-[250px] rounded-xl overflow-hidden bg-[#F7F4EE] border border-black/8 group">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeProduct.sku}
                      src={activeProduct.imageUrl}
                      alt={activeProduct.name}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onClick={() =>
                        openZoom(
                          filteredProducts.map((p) => ({
                            src: p.imageUrl,
                            title: p.name,
                            subtitle: `${p.categoryLabel} · ${p.sku}`,
                          })),
                          Math.max(
                            0,
                            filteredProducts.findIndex((p) => p.sku === activeProduct.sku)
                          )
                        )
                      }
                      className="w-full h-full object-cover cursor-zoom-in"
                    />
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() =>
                      openZoom(
                        filteredProducts.map((p) => ({
                          src: p.imageUrl,
                          title: p.name,
                          subtitle: `${p.categoryLabel} · ${p.sku}`,
                        })),
                        Math.max(
                          0,
                          filteredProducts.findIndex((p) => p.sku === activeProduct.sku)
                        )
                      )
                    }
                    className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-[#171717]/80 text-white hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
                    aria-label="Ampliar fotografía del producto"
                    title="Ampliar foto"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Thumbnail Selector Strip */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {filteredProducts.slice(0, 7).map((thumb) => {
                    const isSel = thumb.sku === activeProduct.sku;
                    return (
                      <button
                        key={thumb.sku}
                        type="button"
                        onClick={() => handleSelectProductCard(thumb)}
                        className={`relative w-14 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                          isSel
                            ? 'border-[#28D6BF] ring-2 ring-[#28D6BF]/25 scale-[1.03]'
                            : 'border-black/10 opacity-75 hover:opacity-100'
                        }`}
                        title={thumb.name}
                      >
                        <img
                          src={thumb.imageUrl}
                          alt={thumb.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Visual Variant Picker, Brand Buttons, Personalization & Instant Add */}
              <div className="lg:col-span-7 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      <span className="font-semibold text-[#20BEA8]">{activeProduct.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{activeProduct.sku}</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171717] mt-0.5">
                      {activeProduct.name}
                    </h2>
                  </div>

                  <motion.div
                    key={`${activeProduct.sku}-${activePrice.label}-${quantity}`}
                    initial={{ scale: 0.95, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-right"
                  >
                    <p className="text-xl sm:text-2xl font-extrabold text-[#171717] tabular-nums leading-none">
                      {activePrice.label}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      por {activeProduct.unitLabel}
                    </p>
                  </motion.div>
                </div>

                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  {activeProduct.description}
                </p>

                {/* Visual Color / Variant Swatches (NO DROPDOWN) */}
                <div>
                  <p className="text-[11px] font-bold text-neutral-500 mb-1.5">
                    Acabado / Variante: <strong className="text-[#171717]">{selectedVariant}</strong>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProduct.variants.map((variant) => {
                      const hex = VARIANT_SWATCH_COLORS[variant];
                      const active = selectedVariant === variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() => {
                            setSelectedVariant(variant);
                            trackKbEvent('select_variant', { sku: activeProduct.sku, variant });
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? 'border-[#28D6BF] bg-[#28D6BF]/12 text-[#171717] ring-1 ring-[#28D6BF]'
                              : 'border-black/10 bg-[#F7F4EE]/70 text-neutral-700 hover:border-black/30'
                          }`}
                        >
                          {hex && (
                            <span
                              className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                              style={{ backgroundColor: hex }}
                            />
                          )}
                          <span>{variant}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personalization Visual Buttons + Brand Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-[11px] font-bold text-neutral-500 mb-1.5">Personalización</p>
                    <div className="flex flex-wrap gap-1.5">
                      {PERSONALIZATION_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedPersonalization(opt)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            selectedPersonalization === opt
                              ? 'bg-[#171717] text-white border-[#171717]'
                              : 'bg-white text-neutral-600 border-black/10 hover:border-[#28D6BF]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-neutral-500 mb-1.5">Opción de marca</p>
                    <div className="flex flex-wrap gap-1.5">
                      {BRAND_OPTIONS.map((brand) => (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => setSelectedBrand(brand)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            selectedBrand === brand
                              ? 'bg-[#28D6BF] text-[#171717] border-[#28D6BF]'
                              : 'bg-white text-neutral-600 border-black/10 hover:border-[#28D6BF]'
                          }`}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Optional note + Quantity +/- + Add to Global Cart */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-black/8">
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Nombre, texto o nota de logo (opcional)..."
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-black/12 text-xs focus:outline-none focus:border-[#28D6BF]"
                  />

                  <div className="inline-flex items-center gap-2 bg-[#F7F4EE] border border-black/10 rounded-xl px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                      className="p-1 rounded-md hover:bg-white cursor-pointer"
                      aria-label="Restar cantidad"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-extrabold tabular-nums min-w-[26px] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="p-1 rounded-md hover:bg-white cursor-pointer"
                      aria-label="Sumar cantidad"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddActiveToCart}
                    className="px-5 py-2.5 rounded-xl bg-[#171717] hover:bg-[#28D6BF] hover:text-[#171717] text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4" /> Añadido al carrito
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        {market === 'INTL' ? 'Añadir a presupuesto' : 'Añadir al carrito'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COMPACT 4-5 COLUMN PRODUCT GRID (150px THUMBNAIL HEIGHT) */}
        <div className="flex items-center justify-between mb-3 px-1">
          <p className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#28D6BF]" />
            <span>Selecciona cualquier miniatura para personalizar arriba o ampliar la foto</span>
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[250px] rounded-2xl bg-white/80 animate-pulse border border-black/5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            {filteredProducts.map((product, idx) => {
              const price = getDisplayPrice(product);
              const isSelected = activeProduct?.sku === product.sku;
              return (
                <motion.article
                  key={product.sku}
                  layout
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18 }}
                  onClick={() => handleSelectProductCard(product)}
                  className={`group bg-white rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#28D6BF] ring-2 ring-[#28D6BF]/25 shadow-md'
                      : 'border-black/8 hover:border-[#28D6BF]/70 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="relative h-[155px] bg-[#F7F4EE] overflow-hidden">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openZoom(
                            filteredProducts.map((p) => ({
                              src: p.imageUrl,
                              title: p.name,
                              subtitle: `${p.categoryLabel} · ${p.sku}`,
                            })),
                            idx
                          );
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#171717]/75 text-white opacity-90 hover:bg-[#28D6BF] hover:text-[#171717] transition-colors cursor-pointer"
                        aria-label={`Ampliar ${product.name}`}
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                      {product.packTier && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#171717]/85 text-[#28D6BF] text-[10px] font-bold">
                          {product.packTier}
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <p className="text-[11px] text-neutral-500 truncate">
                        {product.categoryLabel} · {product.unitLabel}
                      </p>
                      <h3 className="text-sm font-bold text-[#171717] leading-snug line-clamp-2 mt-0.5">
                        {product.name}
                      </h3>
                    </div>
                  </div>

                  <div className="px-3 pb-3 pt-1 flex items-center justify-between gap-2 border-t border-black/5">
                    <span className="text-sm font-extrabold text-[#171717] tabular-nums">
                      {price.label}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        isSelected ? 'text-[#20BEA8]' : 'text-neutral-500 group-hover:text-[#171717]'
                      }`}
                    >
                      {isSelected ? 'Seleccionado' : 'Elegir'}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Compact Bottom Wholesale Callout */}
        <div className="mt-8 p-5 rounded-2xl bg-[#171717] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#28D6BF] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold">¿Necesitas asesoría directa para emprender desde España o Venezuela?</p>
              <p className="text-xs text-neutral-400">
                Te ayudamos a elegir entre KB Start (24 u. / 1 kg), KB Growth (48 u. / 2 kg) o KB Pro (72 u. / 3 kg) con envío incluido en pedidos elegibles.
              </p>
            </div>
          </div>
          <a
            href={buildWhatsAppUrl(
              `¡Hola KB Taller Creativo! Quiero asesoría para pedidos ${mode === 'emprender' ? 'mayoristas' : 'personalizados'} (${market}).`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-[#28D6BF] text-[#171717] text-xs font-extrabold hover:bg-white transition-colors whitespace-nowrap text-center"
          >
            Hablar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};
