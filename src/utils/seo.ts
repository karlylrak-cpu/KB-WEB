export interface RouteSeoConfig {
  path: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  keywords?: string;
  noindex?: boolean;
}

export const CANONICAL_DOMAIN = 'https://www.kbtallercreativo.com';

export const ROUTE_SEO_MAP: Record<string, RouteSeoConfig> = {
  '/': {
    path: '/',
    title: 'KB Taller Creativo — Damos identidad a tus ideas',
    description:
      'Una sola marca. Seis áreas. Soluciones a la carta. Desarrollo web, software, identidad visual, soporte técnico, personalizados y formación en España y Venezuela.',
    breadcrumbLabel: 'Inicio',
    keywords: 'KB Taller Creativo, desarrollo web España, termos personalizados, identidad visual, soporte técnico remoto',
  },
  '/catalogo': {
    path: '/catalogo',
    title: 'Catálogo Interactivo de Personalizados | KB Taller Creativo',
    description:
      'Explora KB Thermal Collection, KB Jewelry Collection y KB Start Business con selector visual en tiempo real. Compra individual en España o al mayor.',
    breadcrumbLabel: 'Personalizados',
    keywords: 'productos personalizados España, termos grabados láser, bisutería acero inoxidable al mayor',
  },
  '/termos': {
    path: '/termos',
    title: 'Termos Personalizados al Detalle y al Mayor | KB Thermal Collection',
    description:
      'Termos de acero inoxidable doble pared grabados en taller propio en España. Compra individual o packs mayoristas KB Start, Growth y Pro.',
    breadcrumbLabel: 'Termos Personalizados',
  },
  '/bisuteria': {
    path: '/bisuteria',
    title: 'Bisutería de Acero Inoxidable 316L al Mayor | KB Jewelry Collection',
    description:
      'Collares, pulseras grabables y pendientes en acero inoxidable 316L listos para emprender con marca propia en España y Venezuela.',
    breadcrumbLabel: 'Bisutería Acero 316L',
  },
  '/emprender-espana': {
    path: '/emprender-espana',
    title: 'Emprender en España — Packs Mayoristas KB Start, Growth y Pro',
    description:
      'Tarifas mayoristas en euros con envío incluido en pedidos elegibles en España. Lanza tu negocio de termos personalizados y bisutería con KB.',
    breadcrumbLabel: 'Emprender en España',
  },
  '/emprender-venezuela': {
    path: '/emprender-venezuela',
    title: 'Emprender en Venezuela — Envíos desde España | KB Taller Creativo',
    description:
      'Tarifas mayoristas especiales en dólares para emprendedores en Venezuela. Productos adquiridos, preparados y enviados desde España con envío incluido.',
    breadcrumbLabel: 'Emprender en Venezuela',
  },
  '/navidad': {
    path: '/navidad',
    title: 'KB Christmas Edition 2026 — Regala Identidad | KB Taller Creativo',
    description:
      'Esta Navidad, regala identidad. Detalles únicos que convierten tus ideas en recuerdos: termos, bisutería y kits personalizados.',
    breadcrumbLabel: 'Navidad 2026',
  },
  '/identidad-visual': {
    path: '/identidad-visual',
    title: 'Identidad Visual y Branding Corporativo | KB Taller Creativo',
    description:
      'Diseño de identidad visual, logotipos, manuales de marca y dirección gráfica aplicada a entornos digitales y físicos.',
    breadcrumbLabel: 'Identidad Visual',
  },
  '/portafolio-creativo': {
    path: '/portafolio-creativo',
    title: 'Portafolio de Identidad Visual — KB Creative Gallery',
    description:
      'Galería editorial interactiva de branding e identidad visual real, incluyendo KB-IDV-001 HS Abogados Asociados y proyectos propios de KB.',
    breadcrumbLabel: 'Portafolio Creativo',
  },
  '/desarrollo-web': {
    path: '/desarrollo-web',
    title: 'Desarrollo Web Profesional y Tiendas Online | KB Taller Creativo',
    description:
      'Páginas web corporativas, catálogos interactivos y comercio electrónico optimizados para SEO, velocidad y conversión comercial.',
    breadcrumbLabel: 'Desarrollo Web',
  },
  '/portafolio-web': {
    path: '/portafolio-web',
    title: 'Portafolio Web Interactivo — KB Web Showroom | KB Taller Creativo',
    description:
      'Explora páginas web reales desarrolladas por KB Taller Creativo: HS Abogados Asociados, Crea tu Catálogo y WMOS con vista previa interactiva.',
    breadcrumbLabel: 'Portafolio Web',
  },
  '/software': {
    path: '/software',
    title: 'Software a Medida, CRM, Odoo y Automatizaciones | KB Tech Lab',
    description:
      'Ingeniería Full Stack: CRM personalizados, integraciones Odoo ERP, bots, APIs y microaplicaciones para escalar tu negocio.',
    breadcrumbLabel: 'Software y Plataformas',
  },
  '/portafolio-tecnologico': {
    path: '/portafolio-tecnologico',
    title: 'KB Tech Lab — Microaplicaciones, CRM y Automatizaciones',
    description:
      'Descubre nuestras microaplicaciones KB-APP-001 Consultor del Clima, KB-APP-002 Tu Futuro en España, flujos de automatización e integraciones.',
    breadcrumbLabel: 'Portafolio Tecnológico',
  },
  '/microaplicaciones': {
    path: '/microaplicaciones',
    title: 'Microaplicaciones con Guía Personalizada | KB Taller Creativo',
    description:
      'Explora KB-APP-001 Consultor del Clima y KB-APP-002 Tu Futuro en España. Todas nuestras microaplicaciones cuentan con una guía personalizada de uso.',
    breadcrumbLabel: 'Microaplicaciones',
  },
  '/crm': {
    path: '/crm',
    title: 'CRM a Medida e Integración Odoo | KB Software y Plataformas',
    description:
      'Centraliza clientes, pedidos, tickets y flujos comerciales mediante CRM configurados e integraciones a medida.',
    breadcrumbLabel: 'CRM y Gestión',
  },
  '/automatizaciones': {
    path: '/automatizaciones',
    title: 'Automatizaciones, Bots e Integraciones API | KB Tech Lab',
    description:
      'Conecta formularios, WhatsApp, CRM, pasarelas de pago y ERP con flujos automatizados seguros.',
    breadcrumbLabel: 'Automatizaciones',
  },
  '/talleres-formacion': {
    path: '/talleres-formacion',
    title: 'Talleres, Formación y Guías Interactivas | KB Taller Creativo',
    description:
      'Aprende. Aplica. Crea. Formación práctica y guías digitales interactivas diseñadas por el equipo de KB Taller Creativo.',
    breadcrumbLabel: 'Talleres y Formación',
  },
  '/guias-interactivas': {
    path: '/guias-interactivas',
    title: 'Guías Interactivas — KB-GUIA-001 y KB-GUIA-002 | KB Taller Creativo',
    description:
      'Explora muestras interactivas y adquiere las guías oficiales de Consultor del Clima y Tu Futuro en España (3,00 € cada una) con descarga protegida.',
    breadcrumbLabel: 'Guías Interactivas',
  },
  '/soporte': {
    path: '/soporte',
    title: 'KB Soporte Técnico — Asistencia Remota, Tickets y Garantías',
    description:
      'Soporte técnico remoto, diagnóstico, instalación de software autorizado, redes y emergencias por videollamada con seguimiento de tickets KB-SUP.',
    breadcrumbLabel: 'Soporte Técnico',
  },
  '/contacto': {
    path: '/contacto',
    title: 'Contacto Directo — KB Taller Creativo (España y Venezuela)',
    description:
      'Solicita presupuesto de desarrollo web, software, identidad visual, soporte técnico o pedidos mayoristas con atención directa por WhatsApp.',
    breadcrumbLabel: 'Contacto',
  },
  '/admin': {
    path: '/admin',
    title: 'KB Control Center — Administración Privada',
    description: 'Panel administrativo privado de KB Taller Creativo.',
    breadcrumbLabel: 'KB Control Center',
    noindex: true,
  },
  '/panel-tecnico': {
    path: '/panel-tecnico',
    title: 'Panel Técnico Privado — KB Soporte',
    description: 'Panel privado de gestión técnica y tickets de KB Taller Creativo.',
    breadcrumbLabel: 'Panel Técnico',
    noindex: true,
  },
};

function upsertMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyRouteSeo(pathname: string, gscVerification?: string) {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const config = ROUTE_SEO_MAP[normalized] || {
    path: normalized,
    title: 'Página no encontrada (404) | KB Taller Creativo',
    description: 'La ruta solicitada no existe. Explora el catálogo, portafolios o servicios de KB Taller Creativo.',
    breadcrumbLabel: '404',
    noindex: true,
  };

  document.title = config.title;
  upsertMeta('meta[name="description"]', 'name', 'description', config.description);
  if (config.keywords) {
    upsertMeta('meta[name="keywords"]', 'name', 'keywords', config.keywords);
  }
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', config.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', config.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', `${CANONICAL_DOMAIN}${config.path}`);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', config.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', config.description);
  upsertMeta(
    'meta[name="robots"]',
    'name',
    'robots',
    config.noindex ? 'noindex, nofollow, noarchive' : 'index, follow'
  );

  if (gscVerification && gscVerification.trim()) {
    upsertMeta(
      'meta[name="google-site-verification"]',
      'name',
      'google-site-verification',
      gscVerification.trim()
    );
  }

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${CANONICAL_DOMAIN}${config.path}`;

  // Update BreadcrumbList structured data for public indexable pages
  const existingLd = document.getElementById('kb-breadcrumb-ld');
  if (existingLd) existingLd.remove();

  if (!config.noindex) {
    const items = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'KB Taller Creativo',
        item: `${CANONICAL_DOMAIN}/`,
      },
    ];
    if (config.path !== '/') {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: config.breadcrumbLabel,
        item: `${CANONICAL_DOMAIN}${config.path}`,
      });
    }
    const script = document.createElement('script');
    script.id = 'kb-breadcrumb-ld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items,
    });
    document.head.appendChild(script);
  }
}
