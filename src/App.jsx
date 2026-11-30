import { useState } from 'react';
import { BazaarCategories } from './components/sections/BazaarCategories';
import { BrandParticipation } from './components/sections/BrandParticipation';
import { ExperienceBanner } from './components/sections/ExperienceBanner';
import { FaqAndContact } from './components/sections/FaqAndContact';
import { Footer } from './components/sections/Footer';
import { Hero } from './components/sections/Hero';
import { Navbar } from './components/sections/Navbar';
import { RegistrationModal } from './components/sections/RegistrationModal';
import { RegistrationSteps } from './components/sections/RegistrationSteps';
import { SponsorsSection } from './components/sections/SponsorsSection';
import { ScrollProgress } from './components/ui/ScrollProgress';
import './App.css';

function App() {
  const [modalOpen, setModalOpen] = useState(false);

  const openRegistrationModal = () => setModalOpen(true);
  const closeRegistrationModal = () => setModalOpen(false);

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>

      <ScrollProgress />
      <Navbar onRegisterClick={openRegistrationModal} />

      <main id="contenido-principal">
        <Hero onRegisterClick={openRegistrationModal} />
        <BrandParticipation onRegisterClick={openRegistrationModal} />
        <BazaarCategories />
        <ExperienceBanner onRegisterClick={openRegistrationModal} />
        <SponsorsSection />
        <RegistrationSteps />
        <FaqAndContact onRegisterClick={openRegistrationModal} />
      </main>

      <Footer />

      <RegistrationModal
        isOpen={modalOpen}
        onClose={closeRegistrationModal}
      />
    </>
  );
}

export default App;
