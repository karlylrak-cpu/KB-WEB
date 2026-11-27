export interface ServiceCategory {
  id: 'all' | 'web' | 'software' | 'marketing' | 'soporte' | 'personalizados' | 'formacion';
  name: string;
  shortName: string;
  hexColor: string;
  textColor: string;
  badgeBg: string;
  badgeText: string;
  description: string;
  note?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  categoryId: 'web' | 'software' | 'marketing' | 'soporte' | 'personalizados' | 'formacion';
  shortDescription: string;
  detailedDescription: string;
  iconName: string;
  deliverables: string[];
  kpi: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  industry: string;
  category: string;
  categorySlug: 'web' | 'software' | 'marketing' | 'soporte' | 'personalizados' | 'formacion';
  image: string;
  summary: string;
  objectives: string[];
  strategies: string[];
  results: {
    value: string;
    label: string;
  }[];
  testimonial?: {
    quote: string;
    author: string;
    role: string;
  };
  duration: string;
  routeTarget?: string;
}

export interface TeamMemberProfile {
  id: string;
  name: string;
  initials: string;
  roleTitle: string;
  specialty: string;
  photoUrl?: string; // Only populated when real authorized photography is uploaded
  accentHex: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  category?: 'general' | 'web' | 'software' | 'marketing' | 'soporte' | 'personalizados' | 'formacion';
  tag?: string;
}

// Brand official identity colors
export const BRAND_COLORS = {
  turquoise: '#28D6BF', // Identidad general y botones
  carbon: '#171717',    // Logo y titulares
  ivory: '#F7F4EE',     // Fondo principal
  lightGray: '#E9EAEC', // Fondos y divisiones
} as const;

// Official Direct WhatsApp Contact (overrideable dynamically via KB Control Center)
export const KB_WHATSAPP_PHONE_RAW = '34602067102';
export const KB_WHATSAPP_PHONE_FORMATTED = '+34 602 067 102';
export const getWhatsAppDirectUrl = (message?: string, phoneOverride?: string) => {
  const text = message?.trim() || '¡Hola KB Taller Creativo!';
  const phone = (phoneOverride || KB_WHATSAPP_PHONE_RAW).replace(/[^\d]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

// Official KB Core Team (Footer & Web Development Credits — zero AI portraits)
export const KB_TEAM_MEMBERS: TeamMemberProfile[] = [
  {
    id: 'karly-pena',
    name: 'Karly Peña',
    initials: 'KP',
    roleTitle: 'Full Stack Developer & Creative Director',
    specialty: 'Desarrollo web, creatividad, soluciones digitales e identidad de marca.',
    accentHex: '#28D6BF',
  },
  {
    id: 'yorman-pinto',
    name: 'Yorman Pinto',
    initials: 'YP',
    roleTitle: 'Full Stack Developer & Automation Specialist',
    specialty: 'Desarrollo web, software, automatizaciones e integraciones.',
    accentHex: '#B9DF16',
  },
  {
    id: 'maria-ruiz',
    name: 'María de los Ángeles Ruiz',
    initials: 'MR',
    roleTitle: 'Frontend Developer & Digital Community Manager',
    specialty: 'Desarrollo web, marketing digital, e-commerce y gestión de comunidades.',
    accentHex: '#D74778',
  },
];

// 6 Official Areas from Visual Identity Guide (Page 2)
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'all',
    name: 'Todos los Servicios',
    shortName: 'Todos',
    hexColor: '#28D6BF',
    textColor: '#171717',
    badgeBg: 'bg-[#28D6BF]/15',
    badgeText: 'text-[#171717]',
    description: 'Una sola marca. Seis áreas. Soluciones a la carta.',
  },
  {
    id: 'web',
    name: 'KB Web & Ecommerce',
    shortName: 'Web & Ecommerce',
    hexColor: '#F4C430',
    textColor: '#171717',
    badgeBg: 'bg-[#F4C430]/20',
    badgeText: 'text-[#171717]',
    description: 'Páginas web, tiendas online, catálogos, reservas y comercio electrónico avanzado.',
    note: 'Ecommerce avanzado pertenece a Web & Ecommerce. Cuando requiere programación o integraciones, las áreas de Web y Software trabajan juntas.',
  },
  {
    id: 'software',
    name: 'KB Software & Automatización',
    shortName: 'Software & Automatización',
    hexColor: '#B9DF16',
    textColor: '#171717',
    badgeBg: 'bg-[#B9DF16]/20',
    badgeText: 'text-[#171717]',
    description: 'Aplicaciones, sistemas a medida, integraciones, CRM/ERP y automatización de procesos.',
  },
  {
    id: 'marketing',
    name: 'KB Marketing & Diseño',
    shortName: 'Marketing & Diseño',
    hexColor: '#D74778',
    textColor: '#FFFFFF',
    badgeBg: 'bg-[#D74778]/15',
    badgeText: 'text-[#D74778]',
    description: 'Identidad visual, diseño gráfico, contenido, marketing digital y gestión de redes sociales.',
  },
  {
    id: 'soporte',
    name: 'KB Soporte Técnico',
    shortName: 'Soporte Técnico',
    hexColor: '#59636F',
    textColor: '#FFFFFF',
    badgeBg: 'bg-[#59636F]/15',
    badgeText: 'text-[#59636F]',
    description: 'Diagnóstico, configuración, mantenimiento y asistencia con equipos, programas y herramientas digitales.',
  },
  {
    id: 'personalizados',
    name: 'KB Personalizados',
    shortName: 'Personalizados',
    hexColor: '#28D6BF',
    textColor: '#171717',
    badgeBg: 'bg-[#28D6BF]/20',
    badgeText: 'text-[#171717]',
    description: 'Regalos, detalles para eventos, artículos para marcas, sublimación y grabado.',
  },
  {
    id: 'formacion',
    name: 'KB Talleres & Formación',
    shortName: 'Talleres & Formación',
    hexColor: '#8064C4',
    textColor: '#FFFFFF',
    badgeBg: 'bg-[#8064C4]/15',
    badgeText: 'text-[#8064C4]',
    description: 'Cursos, talleres, guías interactivas y asesorías prácticas de tecnología, creatividad y emprendimiento.',
  },
];

// Audited Services — Zero unverified or invented numeric statistics
export const SERVICES: ServiceItem[] = [
  // 1. KB WEB & ECOMMERCE (#F4C430)
  {
    id: 'web-tiendas-online',
    title: 'Páginas Web, Tiendas Online & Catálogos',
    categoryId: 'web',
    shortDescription: 'Diseño y desarrollo web moderno, tiendas online optimizadas para vender y catálogos interactivos con reservas.',
    detailedDescription: 'Creamos páginas web y plataformas de venta en Shopify, WooCommerce o arquitectura moderna en React con checkout ágil, visualización de productos en alta definición y navegación fluida en dispositivos móviles.',
    iconName: 'Globe',
    deliverables: [
      'Desarrollo de tienda online o web corporativa personalizada',
      'Configuración de pasarelas de pago locales e internacionales',
      'Catálogo interactivo con filtros y sistema de reservas',
      'Optimización SEO técnico y adaptación móvil completa',
    ],
    kpi: 'Arquitectura rápida y diseño responsive',
  },
  {
    id: 'web-ecommerce-avanzado',
    title: 'Comercio Electrónico Avanzado & Portales de Venta',
    categoryId: 'web',
    shortDescription: 'Ecommerce avanzado con gestión multi-almacén, sincronización de pedidos y arquitectura coordinada con Software.',
    detailedDescription: 'Soluciones complejas de venta digital: portales B2B, suscripciones periódicas, cotizadores interactivos en tiempo real y flujos personalizados de compra coordinados de manera conjunta con nuestra área de software.',
    iconName: 'ShoppingCart',
    deliverables: [
      'Arquitectura headless ecommerce para marcas en crecimiento',
      'Flujos de compra a medida y cotizador interactivo',
      'Integración con plataformas logísticas y facturación',
      'Panel de control de pedidos e inventario centralizado',
    ],
    kpi: 'Desarrollo coordinado Web + Software',
  },

  // 2. KB SOFTWARE & AUTOMATIZACIÓN (#B9DF16)
  {
    id: 'software-custom-apps',
    title: 'Aplicaciones & Sistemas a Medida',
    categoryId: 'software',
    shortDescription: 'Desarrollo de aplicaciones web y microaplicaciones personalizadas para resolver las necesidades exactas de tu operación.',
    detailedDescription: 'Construimos sistemas a medida desde cero: paneles administrativos, portales para clientes, plataformas SaaS y microaplicaciones interactivas con código limpio, escalable y seguro.',
    iconName: 'Code',
    deliverables: [
      'Diseño y arquitectura de sistemas full-stack',
      'Desarrollo frontend React / TypeScript y APIs seguras',
      'Bases de datos estructuradas y control de permisos',
      'Mantenimiento continuo y soporte técnico evolutivo',
    ],
    kpi: 'Código propio, seguro y escalable',
  },
  {
    id: 'software-integraciones-crm',
    title: 'Integraciones, CRM/ERP & Automatización de Procesos',
    categoryId: 'software',
    shortDescription: 'Automatiza tareas manuales, conecta herramientas de tu negocio y centraliza tus clientes con Odoo y CRM a medida.',
    detailedDescription: 'Eliminamos cuellos de botella conectando WhatsApp, pasarelas de pago, bases de datos, Odoo y sistemas de gestión interna mediante bots, webhooks y flujos automáticos.',
    iconName: 'Cpu',
    deliverables: [
      'Automatización de flujos con webhooks, bots y APIs',
      'Implementación y personalización de CRM y Odoo',
      'Sincronización automática de inventario y pedidos',
      'Paneles de métricas e informes automatizados',
    ],
    kpi: 'Procesos conectados sin tareas manuales',
  },

  // 3. KB MARKETING & DISEÑO (#D74778)
  {
    id: 'marketing-identidad-visual',
    title: 'Identidad Visual & Diseño Gráfico Estratégico',
    categoryId: 'marketing',
    shortDescription: 'Branding integral, diseño de logotipos, manuales de marca, piezas gráficas comerciales y packaging.',
    detailedDescription: 'Damos vida visual a las marcas con coherencia y fuerza estética. Diseñamos sistemas gráficos completos que transmiten confianza, posicionamiento y reconocimiento inmediato tanto en pantalla como en soporte físico.',
    iconName: 'Sparkles',
    deliverables: [
      'Manual de identidad visual y guía de marca completa',
      'Diseño de logotipos, tipografías y paletas cromáticas',
      'Piezas gráficas para canales digitales y publicidad',
      'Archivos vectoriales originales para cualquier soporte',
    ],
    kpi: 'Coherencia visual en digital e impreso',
  },
  {
    id: 'marketing-paid-social',
    title: 'Marketing Digital, Contenido & Gestión de Redes Sociales',
    categoryId: 'marketing',
    shortDescription: 'Campañas de publicidad digital (Google & Meta), estrategia de contenido y gestión profesional de comunidades.',
    detailedDescription: 'Atraemos audiencia cualificada mediante campañas estructuradas en Meta Ads y Google Ads, respaldadas por un calendario editorial con contenido visual alineado a tu identidad.',
    iconName: 'TrendingUp',
    deliverables: [
      'Estrategia de captación en Google Ads y Meta Ads',
      'Creación de contenido comercial y calendario editorial',
      'Seguimiento transparente de conversiones y analítica',
      'Optimización continua de creatividades y audiencias',
    ],
    kpi: 'Estrategia medible y gestión cercana',
  },

  // 4. KB SOPORTE TÉCNICO (#59636F)
  {
    id: 'soporte-diagnostico-equipos',
    title: 'Diagnóstico, Configuración & Mantenimiento de Equipos',
    categoryId: 'soporte',
    shortDescription: 'Soporte remoto, diagnóstico informático, mantenimiento preventivo y asistencia para estaciones de trabajo.',
    detailedDescription: 'Brindamos servicio técnico preventivo y correctivo con seguimiento por tickets e informes técnicos para que tus herramientas de trabajo operen con estabilidad.',
    iconName: 'Wrench',
    deliverables: [
      'Diagnóstico informático y resolución de incidencias',
      'Instalación de software autorizado y optimización',
      'Configuración de respaldos y medidas de seguridad',
      'Seguimiento con referencia única de ticket e informe',
    ],
    kpi: 'Asistencia remota y seguimiento por ticket',
  },
  {
    id: 'soporte-programas-digitales',
    title: 'Redes, Módems, Routers & Emergencias por Videollamada',
    categoryId: 'soporte',
    shortDescription: 'Configuración de redes, módems y routers, correos corporativos y atención prioritaria en emergencias.',
    detailedDescription: 'Resolvemos incidencias de conectividad y software profesional en el día a día: configuración de routers, redes locales, suites de trabajo y soporte de emergencia por videollamada.',
    iconName: 'ShieldCheck',
    deliverables: [
      'Configuración de redes, módems y routers',
      'Correos corporativos, licencias y software profesional',
      'Atención de emergencias mediante videollamada',
      'Planes de mantenimiento y suscripciones con garantía',
    ],
    kpi: 'Soporte directo con planes y garantía',
  },

  // 5. KB PERSONALIZADOS (#28D6BF)
  {
    id: 'personalizados-textil-sublimacion',
    title: 'Sublimación Textil, Uniformes & Ropa para Marcas',
    categoryId: 'personalizados',
    shortDescription: 'Estampado y sublimación de alta definición en camisetas, polos, sudaderas y dotaciones corporativas en taller propio.',
    detailedDescription: 'Preparamos prendas personalizadas con fidelidad cromática y durabilidad al lavado. Controlamos el proceso desde el diseño previo hasta el acabado final en nuestro taller.',
    iconName: 'Printer',
    deliverables: [
      'Sublimación y estampados localizados de alta definición',
      'Uniformes corporativos y dotaciones para empresas',
      'Selección de textiles técnicos y algodones de calidad',
      'Control de calidad individual en cada pieza',
    ],
    kpi: 'Producción cuidada en taller propio',
  },
  {
    id: 'personalizados-regalos-grabado',
    title: 'Catálogo Interactivo, Termos, Bisutería & Packs Emprender',
    categoryId: 'personalizados',
    shortDescription: 'KB Thermal Collection, KB Jewelry Collection y packs mayoristas KB Start Business con opción de marca propia.',
    detailedDescription: 'Compra individual en España o tarifas mayoristas para emprender en España y Venezuela (productos adquiridos, preparados y enviados desde España) con presupuesto PDF y configurador.',
    iconName: 'Box',
    deliverables: [
      'KB Thermal Collection: termos y vasos térmicos personalizables',
      'KB Jewelry Collection: bisutería en acero inoxidable 316L',
      'Packs mayoristas KB Start, KB Growth y KB Pro',
      'Opción de personalización y marca propia',
    ],
    kpi: 'Compra individual y modalidad mayorista',
  },

  // 6. KB TALLERES & FORMACIÓN (#8064C4)
  {
    id: 'formacion-cursos-sublimacion',
    title: 'Cursos, Talleres Prácticos & Guías Interactivas',
    categoryId: 'formacion',
    shortDescription: 'Formación práctica de sublimación, creatividad y tecnología junto a nuestra tienda de guías interactivas.',
    detailedDescription: 'Capacitaciones prácticas y recursos digitales interactivos de KB Taller Creativo: aprende a operar herramientas reales, estructurar tu marca y aplicar procesos paso a paso.',
    iconName: 'GraduationCap',
    deliverables: [
      'Talleres prácticos presenciales y online',
      'KB Learning Library: guías PDF interactivas y manuales',
      'Plantillas prácticas y material de formación aplicable',
      'Acompañamiento técnico para resolver dudas reales',
    ],
    kpi: 'Aprende. Aplica. Crea.',
  },
  {
    id: 'formacion-asesorias-emprendimiento',
    title: 'Asesorías Prácticas de Tecnología, Creatividad & Negocio',
    categoryId: 'formacion',
    shortDescription: 'Mentorías 1 a 1 para lanzar tu marca, estructurar tu tienda online y dominar herramientas digitales.',
    detailedDescription: 'Sesiones prácticas personalizadas enfocadas en ejecución real: identidad visual, ecommerce, automatización y gestión comercial para emprendedores y marcas.',
    iconName: 'BookOpen',
    deliverables: [
      'Sesiones prácticas de consultoría 1 a 1',
      'Revisión técnica de tu flujo de trabajo y presencia web',
      'Plan de acción claro con recursos aplicables',
      'Acompañamiento en la implementación',
    ],
    kpi: 'Enfoque práctico adaptado a tu negocio',
  },
];

// Audited Real Own & Capability Projects — ZERO invented clients, ZERO fake figures, ZERO "450 kits"
export const PROJECTS: ProjectItem[] = [
  {
    id: 'kb-ecosistema-web-catalogo',
    title: 'Ecosistema Web Oficial, Catálogo Interactivo & Comercio Mayorista',
    client: 'KB Taller Creativo',
    industry: 'Plataforma Propia · Web & Ecommerce',
    category: 'KB Web & Ecommerce',
    categorySlug: 'web',
    image: '/src/assets/images/portfolio_ecommerce_app_1791837821275.jpg',
    duration: 'En evolución continua',
    routeTarget: '/portafolio-web',
    summary: 'Arquitectura web completa de kbtallercreativo.com: portal multidisciplinar, catálogo interactivo dual (individual y mayorista por mercado), presupuestos PDF y administración centralizada.',
    objectives: [
      'Unificar las 6 áreas de KB Taller Creativo bajo una única identidad coherente y rápida.',
      'Integrar venta individual para España y modalidad mayorista diferenciada para España y Venezuela.',
      'Mantener confidencialidad financiera absoluta en el backend protegido.',
    ],
    strategies: [
      'Frontend React + TypeScript + Tailwind CSS con animaciones cuidadas y respeto a reduced-motion.',
      'Backend Express con validación server-side de precios y protección de datos sensibles.',
      'Firebase Auth + Firestore para gestión dinámica sin modificar código.',
    ],
    results: [
      { value: '6 Áreas', label: 'Ecosistema integrado' },
      { value: '2 Modos', label: 'Compra y emprendimiento' },
      { value: 'PDF', label: 'Presupuesto instantáneo' },
      { value: 'SEO', label: 'Rutas limpias e indexables' },
    ],
  },
  {
    id: 'kb-soporte-plataforma',
    title: 'KB Soporte — Plataforma de Tickets, Diagnóstico e Informes',
    client: 'KB Taller Creativo',
    industry: 'Software & Soporte Técnico',
    category: 'KB Soporte Técnico',
    categorySlug: 'soporte',
    image: '/src/assets/images/case_study_analytics_1791738081226.jpg',
    duration: 'Sistema operativo propio',
    routeTarget: '/soporte',
    summary: 'Sistema propio para gestionar incidencias informáticas, soporte remoto, configuración de redes, emergencias por videollamada, garantías e informes técnicos en PDF.',
    objectives: [
      'Permitir que cualquier cliente solicite asistencia técnica sin registro obligatorio previo.',
      'Generar referencias únicas de ticket con consulta segura de estado.',
      'Centralizar diagnósticos, responsables, horas y garantías en un panel privado.',
    ],
    strategies: [
      'Formulario validado con prevención anti-spam y emisión inmediata de referencia KB-SUP.',
      'Consulta protegida mediante referencia + código de verificación en servidor.',
      'Panel técnico privado con control de acceso por roles y exportación de informe PDF.',
    ],
    results: [
      { value: 'Sin registro', label: 'Apertura ágil de ticket' },
      { value: 'PDF', label: 'Informe técnico descargable' },
      { value: 'RBAC', label: 'Panel técnico privado' },
      { value: 'Remoto', label: 'Asistencia y videollamada' },
    ],
  },
  {
    id: 'consultor-del-clima-app',
    title: 'Consultor del Clima — Microaplicación de Consulta & Datos en Tiempo Real',
    client: 'KB Tech Lab',
    industry: 'Microaplicación Web · Integración API',
    category: 'KB Software & Automatización',
    categorySlug: 'software',
    image: '/src/assets/images/portfolio_saas_crm_1791837870570.jpg',
    duration: 'Proyecto propio KB Tech Lab',
    routeTarget: '/portafolio-tecnologico',
    summary: 'Microaplicación interactiva desarrollada en KB Tech Lab para consumo limpio de APIs externas, visualización clara de datos meteorológicos y experiencia responsive.',
    objectives: [
      'Demostrar integración limpia con APIs externas y manejo robusto de estados.',
      'Ofrecer una interfaz rápida, intuitiva y adaptable a móvil y escritorio.',
      'Servir como referencia modular dentro de KB Tech Lab.',
    ],
    strategies: [
      'Arquitectura desacoplada por componentes reutilizables en React y TypeScript.',
      'Normalización de respuestas externas y estados claros de carga y error.',
      'Diseño limpio con enfoque en legibilidad y velocidad de interacción.',
    ],
    results: [
      { value: 'API', label: 'Integración en tiempo real' },
      { value: 'Modular', label: 'Arquitectura reutilizable' },
      { value: 'Mobile', label: 'Experiencia responsive' },
      { value: 'KB Lab', label: 'Demo interactiva disponible' },
    ],
  },
  {
    id: 'kb-identidad-visual-sistema',
    title: 'Sistema de Identidad Visual & Arquitectura Cromática KB',
    client: 'KB Taller Creativo',
    industry: 'Branding & Dirección Creativa',
    category: 'KB Marketing & Diseño',
    categorySlug: 'marketing',
    image: '/src/assets/images/case_study_branding_1791738090225.jpg',
    duration: 'Guía oficial de marca',
    routeTarget: '/portafolio-creativo',
    summary: 'Diseño completo del sistema de identidad visual de KB Taller Creativo: monograma, paleta maestra (Turquesa KB, Negro Carbón y Marfil), codificación cromática para las 6 áreas y aplicaciones.',
    objectives: [
      'Consolidar seis líneas de servicio bajo una sola marca reconocible.',
      'Definir acentos cromáticos funcionales que guíen al usuario sin fragmentar la marca.',
      'Asegurar consistencia entre web, redes sociales, guías digitales y empaques físicos.',
    ],
    strategies: [
      'Creación de logotipo geométrico adaptable a fondos claros y oscuros.',
      'Sistema tipográfico con DH Milate y Poppins para equilibrio editorial y digital.',
      'Documentación de usos, jerarquías y aplicaciones corporativas.',
    ],
    results: [
      { value: '6 Colores', label: 'Código visual por área' },
      { value: 'Manual', label: 'Reglas de marca claras' },
      { value: 'Omnicanal', label: 'Digital, textil y packaging' },
      { value: 'Galería', label: 'Explorable en Creative Gallery' },
    ],
  },
  {
    id: 'kb-thermal-jewelry-collection',
    title: 'KB Thermal Collection, KB Jewelry & Packs Start Business',
    client: 'KB Personalizados',
    industry: 'Taller Propio & Comercio Mayorista',
    category: 'KB Personalizados',
    categorySlug: 'personalizados',
    image: '/src/assets/images/portfolio_cups_bottles_1791837879499.jpg',
    duration: 'Catálogo activo',
    routeTarget: '/catalogo',
    summary: 'Línea de termos térmicos personalizables, bisutería en acero inoxidable y packs de emprendimiento (KB Start, KB Growth y KB Pro) preparados y verificados en nuestro taller.',
    objectives: [
      'Ofrecer artículos tangibles con acabados cuidados para regalo o marca propia.',
      'Facilitar el arranque de emprendedores en España y Venezuela con packs claros.',
      'Integrar configurador de variantes, personalización y cotización inmediata.',
    ],
    strategies: [
      'Control pieza a pieza en taller propio con pruebas de acabado.',
      'Listas comerciales diferenciadas por mercado sin conversiones improvisadas.',
      'Selección especial KB Christmas Edition 2026 para campañas de regalo.',
    ],
    results: [
      { value: '3 Líneas', label: 'Thermal, Jewelry & Start' },
      { value: 'ES / VE', label: 'Tarifas por mercado' },
      { value: 'Marca', label: 'Personalización disponible' },
      { value: 'Catálogo', label: 'Carrito y PDF integrado' },
    ],
  },
  {
    id: 'kb-guias-interactivas',
    title: 'Guías Interactivas & Biblioteca Digital KB',
    client: 'KB Talleres & Formación',
    industry: 'Educación Digital & Recursos',
    category: 'KB Talleres & Formación',
    categorySlug: 'formacion',
    image: '/src/assets/images/portfolio_workshop_session_1791837853064.jpg',
    duration: 'Tienda activa',
    routeTarget: '/guias-interactivas',
    summary: 'Tienda digital de guías interactivas vinculadas a nuestras microaplicaciones (KB-GUIA-001 Consultor del Clima y KB-GUIA-002 Tu Futuro en España) con visor de muestras y descarga protegida.',
    objectives: [
      'Conservar el formato visual y la interactividad original de cada guía oficial.',
      'Permitir vista previa únicamente de páginas de muestra autorizadas.',
      'Proteger los archivos completos mediante almacenamiento privado y enlaces temporales.',
    ],
    strategies: [
      'Visor interactivo con índice, miniaturas, zoom, pantalla completa y efecto paso de página.',
      'Checkout modular preparado para Stripe, PayPal y Binance Pay con verificación en servidor.',
      'Relación bidireccional entre cada microaplicación y su guía personalizada de uso.',
    ],
    results: [
      { value: '3,00 €', label: 'Por guía oficial (6,00 € las dos)' },
      { value: 'Privado', label: 'Descargas con enlace temporal' },
      { value: 'Visor', label: 'Muestra interactiva segura' },
      { value: 'CMS', label: 'Publicación sin código' },
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    question: '¿Qué es KB Taller Creativo y cómo funciona su modelo multidisciplinar?',
    answer: 'KB Taller Creativo integra tecnología, diseño, comunicación y creaciones personalizadas en un mismo espacio de trabajo. Contamos con 6 áreas especializadas (Web & Ecommerce, Software & Automatización, Marketing & Diseño, Soporte Técnico, Personalizados y Talleres & Formación), permitiéndote resolver desde el desarrollo técnico de tu plataforma hasta tus artículos personalizados o identidad visual bajo una misma marca.',
    category: 'general',
    tag: 'Ecosistema KB',
  },
  {
    question: '¿Cómo funcionan las "Soluciones a la Carta"?',
    answer: 'Escuchamos lo que necesitas y combinamos nuestros servicios en un plan pensado a tu medida. Por ejemplo: identidad visual + tienda online + redes sociales + regalos de marca. Coordinamos las distintas áreas para que no tengas que contratar múltiples agencias o proveedores independientes.',
    category: 'general',
    tag: 'A la Carta',
  },
  {
    question: '¿Cómo funciona la compra individual y mayorista en KB Personalizados?',
    answer: 'En nuestro catálogo interactivo puedes alternar entre «Quiero comprar» (compra individual disponible en España) y «Quiero emprender» (packs mayoristas KB Start, KB Growth y KB Pro con tarifas propias para España en euros y tarifas especiales de captación para Venezuela en dólares, adquiridos, preparados y enviados desde España). Para otros países preparamos un presupuesto personalizado.',
    category: 'personalizados',
    tag: 'Catálogo & Emprender',
  },
  {
    question: '¿Puedo solicitar soporte técnico sin crear una cuenta?',
    answer: 'Sí. En el área de KB Soporte puedes abrir una solicitud de asistencia técnica directamente sin registro previo. El sistema genera una referencia única de ticket y un código privado para que consultes el estado de tu diagnóstico en cualquier momento.',
    category: 'general',
    tag: 'KB Soporte',
  },
  {
    question: '¿Cómo se verifican las valoraciones en KB Experiences?',
    answer: 'Todas las valoraciones en KB Experiences son reales. Distinguimos de forma transparente entre Identidad confirmada (acceso con Google), Cliente verificado (validado mediante enlace privado asociado a un proyecto o pedido real) y Reseña oficial de Google. Nunca publicamos correos electrónicos ni inventamos opiniones.',
    category: 'general',
    tag: 'Transparencia',
  },
  {
    question: '¿Cómo solicito una cotización o presupuesto?',
    answer: 'Puedes usar el configurador de Soluciones a la Carta, generar un presupuesto PDF desde el catálogo interactivo o hacer clic en el botón de WhatsApp. Tu mensaje incluirá automáticamente la referencia del área o producto que estás consultando.',
    category: 'general',
    tag: 'Cotización',
  },
];
