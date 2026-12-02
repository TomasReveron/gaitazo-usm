import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BazaarCategories } from './components/sections/BazaarCategories';
import { BrandParticipation } from './components/sections/BrandParticipation';
import { ExperienceBanner } from './components/sections/ExperienceBanner';
import { FaqAndContact } from './components/sections/FaqAndContact';
import { Footer } from './components/sections/Footer';
import { Hero } from './components/sections/Hero';
import { Navbar } from './components/sections/Navbar';
import { RegistrationSteps } from './components/sections/RegistrationSteps';
import { SponsorsSection } from './components/sections/SponsorsSection';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { REGISTRATIONS_OPEN } from './data/eventData';
import './App.css';

const RegistrationPage = lazy(() =>
  import('./components/pages/RegistrationPage').then((m) => ({
    default: m.RegistrationPage,
  }))
);

const BoothPassPage = lazy(() =>
  import('./components/pages/BoothPassPage').then((m) => ({
    default: m.BoothPassPage,
  }))
);

const AdminPage = lazy(() =>
  import('./components/pages/AdminPage').then((m) => ({
    default: m.AdminPage,
  }))
);

function getNormalizedPath() {
  const path = window.location.pathname;
  if (path === '/registro' || path === '/puesto' || path === '/admin') {
    return path;
  }
  return '/';
}

function App() {
  const [route, setRoute] = useState(getNormalizedPath);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getNormalizedPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToRegistro = useCallback(() => {
    if (!REGISTRATIONS_OPEN) return;
    if (window.location.pathname !== '/registro') {
      window.history.pushState({}, '', '/registro');
      setRoute('/registro');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateHome = useCallback((hash = '#inicio') => {
    const isAlreadyHome = window.location.pathname === '/';
    if (!isAlreadyHome) {
      window.history.pushState({}, '', `/${hash || ''}`);
      setRoute('/');
    }

    window.setTimeout(() => {
      if (hash && hash !== '#inicio') {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, isAlreadyHome ? 0 : 80);
  }, []);

  const renderPage = () => {
    if (route === '/registro') {
      return (
        <Suspense fallback={<div className="reg-loading">Cargando formulario...</div>}>
          <RegistrationPage onNavigateHome={navigateHome} />
        </Suspense>
      );
    }

    if (route === '/puesto') {
      return (
        <Suspense fallback={<div className="reg-loading">Cargando tu pase...</div>}>
          <BoothPassPage onNavigateHome={navigateHome} />
        </Suspense>
      );
    }

    if (route === '/admin') {
      return (
        <Suspense fallback={<div className="reg-loading">Cargando panel...</div>}>
          <AdminPage onNavigateHome={navigateHome} />
        </Suspense>
      );
    }

    return (
      <>
        <Hero onRegisterClick={navigateToRegistro} />
        <BrandParticipation onRegisterClick={navigateToRegistro} />
        <BazaarCategories />
        <ExperienceBanner onRegisterClick={navigateToRegistro} />
        <SponsorsSection />
        <RegistrationSteps />
        <FaqAndContact onRegisterClick={navigateToRegistro} />
      </>
    );
  };

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <ScrollProgress />
      <Navbar
        isSubPage={route !== '/'}
        onRegisterClick={navigateToRegistro}
        onNavigateHome={navigateHome}
      />

      <main id="contenido-principal">{renderPage()}</main>

      <Footer onNavigateHome={navigateHome} />
    </>
  );
}

export default App;
