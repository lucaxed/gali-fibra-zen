import { useState } from "react";
import CustomCursor from "@/components/CustomCursor";
import Hero from "@/components/Hero";
import TrustBar from "@/components/TrustBar";
import PlanConfigurator, { type Selection } from "@/components/PlanConfigurator";
import ContractingWizard from "@/components/ContractingWizard";
import WhyGaliFibra from "@/components/WhyGaliFibra";
import CoverageChecker from "@/components/CoverageChecker";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import WhatsAppButton from "@/components/WhatsAppButton";
import Footer from "@/components/Footer";

const Index = () => {
  const [contractSelection, setContractSelection] = useState<Selection | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <CustomCursor />
      <Hero />
      <TrustBar />
      <PlanConfigurator onContract={setContractSelection} />
      <CoverageChecker />
      <WhyGaliFibra />
      <FAQ />
      <Contact />
      <Footer />
      <WhatsAppButton />
      {contractSelection && (
        <ContractingWizard
          selection={contractSelection}
          onClose={() => setContractSelection(null)}
        />
      )}
    </div>
  );
};

export default Index;
