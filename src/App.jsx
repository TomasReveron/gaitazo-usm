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
import './App.css';

const RegistrationPage = lazy(() =>
  import('./components/pages/RegistrationPage').then((m) => ({
    default: m.RegistrationPage,
  }))
);

function getNormalizedPath() {
  return window.location.pathname === '/registro' ? '/registro' : '/';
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

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <ScrollProgress />
      <Navbar
        isRegistrationPage={route === '/registro'}
        onRegisterClick={navigateToRegistro}
        onNavigateHome={navigateHome}
      />

      <main id="contenido-principal">
        {route === '/registro' ? (
          <Suspense fallback={<div className="reg-loading">Cargando formulario...</div>}>
            <RegistrationPage onNavigateHome={navigateHome} />
          </Suspense>
        ) : (
          <>
            <Hero onRegisterClick={navigateToRegistro} />
            <BrandParticipation onRegisterClick={navigateToRegistro} />
            <BazaarCategories />
            <ExperienceBanner onRegisterClick={navigateToRegistro} />
            <SponsorsSection />
            <RegistrationSteps />
            <FaqAndContact onRegisterClick={navigateToRegistro} />
          </>
        )}
      </main>

      <Footer onNavigateHome={navigateHome} />
    </>
  );
}

export default App;
