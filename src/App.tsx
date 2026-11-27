import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar.tsx';
import { Hero } from './components/Hero.tsx';
import { ServicesSection } from './components/ServicesSection.tsx';
import { PortfolioSection } from './components/PortfolioSection.tsx';
import { TestimonialsSection } from './components/TestimonialsSection.tsx';
import { FaqSection } from './components/FaqSection.tsx';
import { Footer } from './components/Footer.tsx';
import { ProjectModal } from './components/ProjectModal.tsx';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton.tsx';
import { CustomSolutionsSection } from './components/CustomSolutionsSection.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { GlobalCartDrawer } from './components/GlobalCartDrawer.tsx';
import { InteractiveZoomViewer } from './components/InteractiveZoomViewer.tsx';
import { ConsentBanner } from './components/ConsentBanner.tsx';
import { ProjectItem } from './data/agencyData.ts';
import { useApp } from './context/AppContext.tsx';

const CatalogPage = lazy(() =>
  import('./components/CatalogPage.tsx').then((m) => ({ default: m.CatalogPage }))
);
const CreativeGalleryPage = lazy(() =>
  import('./components/CreativeGalleryPage.tsx').then((m) => ({ default: m.CreativeGalleryPage }))
);
const WebShowroomPage = lazy(() =>
  import('./components/WebShowroomPage.tsx').then((m) => ({ default: m.WebShowroomPage }))
);
const TechLabPage = lazy(() =>
  import('./components/TechLabPage.tsx').then((m) => ({ default: m.TechLabPage }))
);
const LearningLibraryPage = lazy(() =>
  import('./components/LearningLibraryPage.tsx').then((m) => ({ default: m.LearningLibraryPage }))
);
const SupportPage = lazy(() =>
  import('./components/SupportPage.tsx').then((m) => ({ default: m.SupportPage }))
);
const AdminControlCenter = lazy(() =>
  import('./components/AdminControlCenter.tsx').then((m) => ({ default: m.AdminControlCenter }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage }))
);

const CATALOG_ROUTES = new Set([
  '/catalogo',
  '/termos',
  '/bisuteria',
  '/emprender-espana',
  '/emprender-venezuela',
  '/navidad',
]);

const CREATIVE_ROUTES = new Set(['/portafolio-creativo', '/identidad-visual']);
const WEB_ROUTES = new Set(['/portafolio-web', '/desarrollo-web']);
const TECH_ROUTES = new Set([
  '/portafolio-tecnologico',
  '/software',
  '/microaplicaciones',
  '/crm',
  '/automatizaciones',
]);
const LEARNING_ROUTES = new Set(['/guias-interactivas', '/talleres-formacion']);

const PageLoader: React.FC = () => (
  <div className="pt-32 pb-24 min-h-[60vh] flex items-center justify-center bg-[#F7F4EE]">
    <div className="flex flex-col items-center gap-2.5">
      <div className="w-7 h-7 rounded-full border-2 border-[#171717]/15 border-t-[#28D6BF] animate-spin" />
      <span className="text-xs font-bold text-neutral-500">Cargando experiencia KB...</span>
    </div>
  </div>
);

export default function App() {
  const {
    currentPath,
    selectedCategory,
    setSelectedCategory,
    whatsappCustomMessage,
    openWhatsApp,
    clearWhatsAppMessage,
  } = useApp();

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const handleSelectProjectForProposal = (project: ProjectItem) => {
    setSelectedProject(null);
    openWhatsApp(
      `¡Hola KB Taller Creativo! Solicito una propuesta estratégica adaptada al proyecto "${project.client}" (${project.title}).`
    );
  };

  const normalizedPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  useEffect(() => {
    if (normalizedPath === '/contacto') {
      const target = document.getElementById('contacto');
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 120);
      }
    }
  }, [normalizedPath]);

  const renderPage = () => {
    if (CATALOG_ROUTES.has(normalizedPath)) {
      return <CatalogPage />;
    }

    if (CREATIVE_ROUTES.has(normalizedPath)) {
      return <CreativeGalleryPage />;
    }

    if (WEB_ROUTES.has(normalizedPath)) {
      return <WebShowroomPage />;
    }

    if (TECH_ROUTES.has(normalizedPath)) {
      return <TechLabPage />;
    }

    if (LEARNING_ROUTES.has(normalizedPath)) {
      return <LearningLibraryPage />;
    }

    if (normalizedPath === '/soporte') {
      return <SupportPage />;
    }

    if (normalizedPath === '/panel-tecnico') {
      return <AdminControlCenter initialMode="tech_panel" />;
    }

    if (normalizedPath === '/admin') {
      return <AdminControlCenter initialMode="admin" />;
    }

    if (normalizedPath === '/' || normalizedPath === '/contacto') {
      // Original KB Taller Creativo Homepage preserved intact
      return (
        <>
          {/* Bento Hero Section with tactile keys & brand copy */}
          <Hero
            onOpenProjectModal={() => openWhatsApp()}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
          />

          {/* Services Categorized Section with 6 Official Areas */}
          <ServicesSection
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          {/* Signature Soluciones a la Carta Module */}
          <CustomSolutionsSection onOpenWhatsApp={openWhatsApp} />

          {/* Portfolio Section with 6 Area Filters & Specialized Showrooms */}
          <PortfolioSection onSelectProject={(project) => setSelectedProject(project)} />

          {/* KB Experiences: Editorial Mural & Verified Client Reviews */}
          <TestimonialsSection />

          {/* Operational FAQ */}
          <FaqSection />
        </>
      );
    }

    return <NotFoundPage />;
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#171717] selection:bg-[#28D6BF] selection:text-[#171717] relative">
      {/* Preserved Navigation with Interactive Submenus, Emprender, Global Cart & Iniciar Sesión */}
      <Navbar onOpenProjectModal={() => openWhatsApp()} />

      <main>
        <Suspense fallback={<PageLoader />}>{renderPage()}</Suspense>
      </main>

      {/* Preserved Footer with KB Direction & Development Team */}
      <Footer />

      {/* Interactive Detail Modal for Homepage Projects */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectForProposal={handleSelectProjectForProposal}
      />

      {/* Unified Global Cart Drawer (Physical, Wholesale & Digital Guides) */}
      <GlobalCartDrawer />

      {/* Universal High-Resolution Image Zoom & Gallery Lightbox */}
      <InteractiveZoomViewer />

      {/* Discreet Real Google Auth Modal */}
      <AuthModal />

      {/* Consent-Gated Analytics Banner */}
      <ConsentBanner />

      {/* Floating WhatsApp Action Button with Live Contextual Messaging */}
      <WhatsAppFloatingButton
        customMessage={whatsappCustomMessage}
        onClearCustomMessage={clearWhatsAppMessage}
      />
    </div>
  );
}
