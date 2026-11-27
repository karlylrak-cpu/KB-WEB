import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  BookOpen,
  Package,
  Rocket,
  FileDown,
  MessageCircle,
  CreditCard,
  ShieldCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { downloadCommercialQuotePdf } from '../utils/pdfGenerator.ts';
import { trackKbEvent } from '../utils/analytics.ts';

interface PaymentProviderInfo {
  id: 'stripe' | 'paypal' | 'binance_pay';
  name: string;
  configured: boolean;
  sandboxAvailable: boolean;
  liveChargesEnabled: boolean;
  description: string;
}

interface TestOrderResponse {
  orderRef: string;
  provider: string;
  notice: string;
  downloads: Array<{ slug: string; title: string; downloadUrl: string; expiresAt: string }>;
}

export const GlobalCartDrawer: React.FC = () => {
  const {
    cartItems,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    siteSettings,
    user,
    buildWhatsAppUrl,
  } = useApp();

  const [providers, setProviders] = useState<PaymentProviderInfo[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<'stripe' | 'paypal' | 'binance_pay'>('stripe');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [testOrder, setTestOrder] = useState<TestOrderResponse | null>(null);

  useEffect(() => {
    if (!cartDrawerOpen) return;
    fetch('/api/payments/providers')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.providers)) setProviders(d.providers);
      })
      .catch(() => setProviders([]));
  }, [cartDrawerOpen]);

  const directItems = cartItems.filter((i) => !i.quoteOnly && i.unitPrice !== null);
  const quoteItems = cartItems.filter((i) => i.quoteOnly || i.unitPrice === null);

  const currencies = Array.from(new Set(directItems.map((i) => i.currency)));
  const hasMixedCurrencies = currencies.length > 1;
  const primaryCurrency = currencies[0] || 'EUR';
  const currencySymbol = primaryCurrency === 'USD' ? '$' : '€';

  const directTotal = directItems.reduce(
    (sum, item) => sum + (item.unitPrice || 0) * item.quantity,
    0
  );

  const digitalItems = directItems.filter((i) => i.kind === 'digital');
  const physicalItems = directItems.filter((i) => i.kind !== 'digital');

  const formatMoney = (val: number, cur: string) =>
    cur === 'USD' ? `$${val.toFixed(2)}` : `${val.toFixed(2).replace('.', ',')} €`;

  const handleDownloadPdf = () => {
    const ref = `KB-PRES-${Date.now().toString().slice(-6)}`;
    downloadCommercialQuotePdf({
      quoteRef: ref,
      modeLabel:
        digitalItems.length > 0 && physicalItems.length > 0
          ? 'Mixto (Físico + Guías Digitales)'
          : digitalItems.length > 0
            ? 'Guías Interactivas Digitales'
            : 'Personalizados / Mayorista',
      marketLabel: hasMixedCurrencies ? 'Multi-moneda (ver detalle)' : primaryCurrency === 'USD' ? 'Venezuela (USD)' : 'España (EUR)',
      currencyNote:
        'Presupuesto orientativo emitido por KB Taller Creativo. Los precios mostrados corresponden a tarifas comerciales públicas vigentes.',
      clientName: clientName || user?.displayName || undefined,
      items: cartItems.map((it) => ({
        name: it.name,
        sku: it.sku,
        variant: `${it.variant}${it.brandOption ? ` · ${it.brandOption}` : ''}`,
        quantity: it.quantity,
        unitPriceLabel: it.unitPrice !== null ? formatMoney(it.unitPrice, it.currency) : 'A presupuestar',
        subtotalLabel:
          it.unitPrice !== null ? formatMoney(it.unitPrice * it.quantity, it.currency) : 'A presupuestar',
        personalizationNote: it.personalizationNote,
      })),
      totalLabel: hasMixedCurrencies
        ? 'Separar monedas para pago'
        : quoteItems.length > 0 && directItems.length === 0
          ? 'Sujeto a presupuesto'
          : formatMoney(directTotal, primaryCurrency),
      whatsappFormatted: siteSettings.whatsappPhoneFormatted,
    });
  };

  const buildCartWhatsAppMessage = () => {
    const lines = cartItems.map(
      (it) =>
        `• [${it.kind === 'digital' ? 'Guía' : it.kind === 'wholesale' ? 'Mayorista' : 'Físico'}] ${it.name} (${it.variant}) x${it.quantity}${
          it.brandOption ? ` · ${it.brandOption}` : ''
        }${it.personalizationNote ? ` · Nota: ${it.personalizationNote}` : ''}`
    );
    return `¡Hola KB Taller Creativo! Te envío mi selección del carrito:\n${lines.join('\n')}${
      !hasMixedCurrencies && directTotal > 0 ? `\nTotal estimado: ${formatMoney(directTotal, primaryCurrency)}` : ''
    }`;
  };

  const handleSandboxCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasMixedCurrencies) {
      setCheckoutError('No se pueden mezclar monedas distintas (EUR y USD) en la misma operación de pago.');
      return;
    }
    if (digitalItems.length === 0) return;

    setCheckoutBusy(true);
    setCheckoutError(null);
    trackKbEvent('begin_checkout', {
      provider: selectedProvider,
      items: digitalItems.length,
      total: Number(directTotal.toFixed(2)),
    });

    try {
      const resp = await fetch('/api/checkout/guides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: selectedProvider,
          items: digitalItems.map((d) => ({ slug: d.sku.toLowerCase(), title: d.name, priceEur: d.unitPrice })),
          customerName: clientName || user?.displayName || 'Invitado KB',
          customerEmail: clientEmail || user?.email || '',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setCheckoutError(data.error || 'No se pudo iniciar la prueba de pasarela.');
      } else {
        setTestOrder({
          orderRef: data.orderRef,
          provider: data.providerLabel || selectedProvider,
          notice: data.notice,
          downloads: data.downloads || [],
        });
      }
    } catch {
      setCheckoutError('No fue posible conectar con el servidor de pagos.');
    } finally {
      setCheckoutBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCartDrawerOpen(false)}
          className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Carrito global KB Taller Creativo"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#171717] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#28D6BF]" />
                <div>
                  <h2 className="text-sm font-bold leading-none">Carrito Global KB</h2>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Físicos, Mayoristas &amp; Guías Interactivas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Cerrar carrito"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {testOrder ? (
                <div className="p-4 rounded-2xl bg-[#F7F4EE] border border-[#28D6BF] space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#171717]">
                    <CheckCircle2 className="w-4 h-4 text-[#28D6BF]" />
                    <span>Prueba de pasarela ({testOrder.provider}) · {testOrder.orderRef}</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">{testOrder.notice}</p>
                  <div className="space-y-2">
                    {testOrder.downloads.map((dl) => (
                      <a
                        key={dl.slug}
                        href={dl.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackKbEvent('digital_download', { slug: dl.slug })}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-black/10 text-xs font-bold text-[#171717] hover:border-[#8064C4]"
                      >
                        <span className="truncate pr-2">{dl.title}</span>
                        <Download className="w-4 h-4 text-[#8064C4] shrink-0" />
                      </a>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTestOrder(null)}
                    className="text-xs font-bold text-[#171717] underline cursor-pointer"
                  >
                    Volver al carrito
                  </button>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <ShoppingBag className="w-9 h-9 text-neutral-300 mx-auto" />
                  <p className="text-sm font-bold text-neutral-700">Tu carrito está vacío</p>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                    Añade productos personalizados, packs para emprender o guías interactivas desde cualquier área.
                  </p>
                </div>
              ) : (
                <>
                  {/* Currency Mixing Warning */}
                  {hasMixedCurrencies && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Tienes artículos en <strong>EUR</strong> y <strong>USD</strong>. Separa las monedas antes de iniciar el pago online o solicita un presupuesto unificado por WhatsApp.
                      </span>
                    </div>
                  )}

                  {/* Cart Items List */}
                  <div className="space-y-2.5">
                    {cartItems.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        className="p-3 rounded-2xl bg-[#F7F4EE] border border-black/8 flex gap-3 items-start"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-black/8"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold mb-0.5">
                            {item.kind === 'digital' ? (
                              <span className="inline-flex items-center gap-1 text-[#8064C4]">
                                <BookOpen className="w-3 h-3" /> Digital · Guía
                              </span>
                            ) : item.kind === 'wholesale' ? (
                              <span className="inline-flex items-center gap-1 text-[#171717]">
                                <Rocket className="w-3 h-3 text-[#28D6BF]" /> Mayorista
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#20BEA8]">
                                <Package className="w-3 h-3" /> Físico · Personalizado
                              </span>
                            )}
                            <span aria-hidden="true" className="text-neutral-400">·</span>
                            <span className="text-neutral-500 font-mono">{item.sku}</span>
                          </div>

                          <p className="text-xs font-bold text-[#171717] leading-snug truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-neutral-500 truncate">
                            {item.variant}
                            {item.brandOption ? ` · ${item.brandOption}` : ''}
                          </p>
                          {item.personalizationNote && (
                            <p className="text-[10px] text-neutral-600 italic truncate mt-0.5">
                              “{item.personalizationNote}”
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-2">
                            <div className="inline-flex items-center gap-1.5 bg-white rounded-lg border border-black/10 px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.id, -1)}
                                className="p-0.5 text-neutral-600 hover:text-[#171717] cursor-pointer"
                                aria-label="Reducir cantidad"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold tabular-nums min-w-[18px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.id, 1)}
                                className="p-0.5 text-neutral-600 hover:text-[#171717] cursor-pointer"
                                aria-label="Aumentar cantidad"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold text-[#171717] tabular-nums">
                                {item.unitPrice !== null
                                  ? formatMoney(item.unitPrice * item.quantity, item.currency)
                                  : 'A presupuestar'}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeCartItem(item.id)}
                                className="text-neutral-400 hover:text-rose-600 cursor-pointer"
                                aria-label="Eliminar artículo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Modular Digital Payment Selector (only when digital guides in cart) */}
                  {digitalItems.length > 0 && !hasMixedCurrencies && (
                    <form
                      onSubmit={handleSandboxCheckout}
                      className="p-4 rounded-2xl bg-[#171717] text-white space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-[#28D6BF]" />
                          Checkout Digital (Modo Pruebas)
                        </p>
                        <span className="text-[10px] text-[#28D6BF] font-mono">Sin cobro real</span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'stripe', label: 'Stripe' },
                            { id: 'paypal', label: 'PayPal' },
                            { id: 'binance_pay', label: 'Binance Pay' },
                          ] as const
                        ).map((p) => {
                          const info = providers.find((pr) => pr.id === p.id);
                          const active = selectedProvider === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setSelectedProvider(p.id)}
                              className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#28D6BF] text-[#171717] border-[#28D6BF]'
                                  : 'bg-white/5 text-neutral-300 border-white/15 hover:border-white/35'
                              }`}
                            >
                              {p.label}
                              <span className="block text-[9px] opacity-75 font-normal">
                                {info?.configured ? 'Lista' : 'Pruebas'}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        <input
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Tu nombre (compra como invitado)"
                          className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-neutral-400"
                        />
                        <input
                          type="email"
                          required
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          placeholder="Correo para justificante y enlace seguro"
                          className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-neutral-400"
                        />
                      </div>

                      {checkoutError && (
                        <p className="text-[11px] text-rose-300 font-semibold">{checkoutError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={checkoutBusy}
                        className="w-full py-2.5 rounded-xl bg-[#8064C4] hover:bg-white hover:text-[#171717] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {checkoutBusy
                          ? 'Verificando en servidor...'
                          : `Probar flujo ${selectedProvider.replace('_', ' ').toUpperCase()} (${formatMoney(
                              digitalItems.reduce((s, d) => s + (d.unitPrice || 0) * d.quantity, 0),
                              primaryCurrency
                            )})`}
                      </button>

                      <p className="text-[10px] text-neutral-400 flex items-start gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#28D6BF] shrink-0 mt-0.5" />
                        <span>
                          Los cobros reales permanecen desactivados hasta configurar credenciales oficiales y webhooks firmados.
                        </span>
                      </p>
                    </form>
                  )}
                </>
              )}
            </div>

            {/* Footer Totals & Commercial Actions */}
            {cartItems.length > 0 && !testOrder && (
              <div className="p-4 border-t border-black/10 bg-[#F7F4EE] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-600 font-semibold">
                    {quoteItems.length > 0 && directItems.length === 0
                      ? 'Artículos para presupuesto'
                      : `Total estimado (${primaryCurrency})`}
                  </span>
                  <span className="text-base font-extrabold text-[#171717] tabular-nums">
                    {hasMixedCurrencies
                      ? 'Multi-moneda'
                      : directItems.length > 0
                        ? `${currencySymbol === '$' ? '$' : ''}${directTotal.toFixed(2).replace('.', ',')}${
                            currencySymbol === '€' ? ' €' : ''
                          }`
                        : 'A consultar'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="py-2.5 px-3 rounded-xl bg-white border border-black/15 text-[#171717] text-xs font-bold hover:border-[#171717] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Presupuesto PDF
                  </button>
                  <a
                    href={buildWhatsAppUrl(buildCartWhatsAppMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackKbEvent('whatsapp_click', { source: 'global_cart' })}
                    className="py-2.5 px-3 rounded-xl bg-[#28D6BF] text-[#171717] text-xs font-bold hover:bg-[#171717] hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Enviar Pedido
                  </a>
                </div>

                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full text-[11px] text-neutral-500 hover:text-rose-600 font-semibold cursor-pointer"
                >
                  Vaciar carrito
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
