import { useState } from "react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import PlanConfigurator, { type Selection } from "@/components/PlanConfigurator";
import ContractingWizard from "@/components/ContractingWizard";
import EmpresasSection from "@/components/EmpresasSection";
import WhyGaliFibra from "@/components/WhyGaliFibra";
import CoverageChecker from "@/components/CoverageChecker";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import StatsCounters from "@/components/StatsCounters";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/Footer";

const Index = () => {
  const [contractSelection, setContractSelection] = useState<Selection | null>(null);
  const [empresasPlan, setEmpresasPlan] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <CustomCursor />
      <Navbar />
      <Hero />
      <TrustBar />
      <PlanConfigurator onContract={setContractSelection} />
      <EmpresasSection onContract={(planName) => setEmpresasPlan(planName)} />
      <CoverageChecker />
      <WhyGaliFibra />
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
