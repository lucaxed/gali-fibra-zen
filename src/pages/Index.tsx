import { useState, useCallback } from "react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import PlanConfigurator, { type Selection } from "@/components/PlanConfigurator";
import ContractingWizard from "@/components/ContractingWizard";
import EmpresasSection from "@/components/EmpresasSection";
import CoverageChecker from "@/components/CoverageChecker";
import SavingsCalculator from "@/components/SavingsCalculator";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import StatsCounters from "@/components/StatsCounters";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/Footer";
import UrgencyBanner from "@/components/UrgencyBanner";

const Index = () => {
  const [contractSelection, setContractSelection] = useState<Selection | null>(null);
  const [empresasPlan, setEmpresasPlan] = useState<string | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const handleBannerVisibility = useCallback((v: boolean) => setBannerVisible(v), []);

  return (
    <div className="min-h-screen bg-background">
      <CustomCursor />
      <UrgencyBanner onVisibilityChange={handleBannerVisibility} />
      <Navbar topOffset={bannerVisible ? 40 : 0} />
      <Hero />
      <TrustBar />
      <PlanConfigurator onContract={setContractSelection} />
      <EmpresasSection onContract={(planName) => setEmpresasPlan(planName)} />
      <CoverageChecker />
      <SavingsCalculator />
      <Testimonials />
      <FAQ />
      <Contact />
      <StatsCounters />
      <Footer />
      <WhatsAppButton />
      {contractSelection && (
        <ContractingWizard
          selection={contractSelection}
          onClose={() => setContractSelection(null)}
        />
      )}
      {empresasPlan && (
        <ContractingWizard
          selection={{
            fibra: { id: "fibra-1000", speed: "1000 Mb", price: 29.95, regularPrice: 39.95 },
            tv: null,
            tvAddons: [],
            extraDecoders: 0,
            mobileLines: [],
            fixo: false,
            satellite: false,
            noFibraCoverage: false,
          }}
          empresasPlanName={empresasPlan}
          onClose={() => setEmpresasPlan(null)}
        />
      )}
    </div>
  );
};

export default Index;
