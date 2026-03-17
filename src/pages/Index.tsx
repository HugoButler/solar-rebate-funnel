import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import BillStep from "@/components/BillStep";
import LeadCaptureStep from "@/components/LeadCaptureStep";
import ResultsPage from "@/components/ResultsPage";

type Step = "hero" | "bill" | "lead" | "results";

const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbylqaSBzX5a1PakYfVsAfW-KLY6D4YVkENu4c4Gx5OtaqCGjiTgaaPSoj3hU9xfXvO9/exec";

function sendLead(payload: {
  name: string; phone: string; email: string;
  postcode: string; billRange: string; tag: string;
}) {
  fetch(WEBHOOK_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {/* silent fail */});
}

const Index = () => {
  const [step, setStep] = useState<Step>("hero");
  const [isDark, setIsDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#141414" : "#ffffff");
  }, [isDark]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  const [postcode, setPostcode] = useState("");
  const [billRange, setBillRange] = useState("");
  const [leadData, setLeadData] = useState({ name: "", phone: "", email: "" });

  const handlePostcode = (pc: string) => {
    setPostcode(pc);
    setStep("bill");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBill = (bill: string) => {
    setBillRange(bill);
    setStep("lead");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLead = (data: { name: string; phone: string; email: string }) => {
    setLeadData(data);
    sendLead({ ...data, postcode, billRange, tag: "Normal Lead" });
    setStep("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleHotLead = () => {
    sendLead({ ...leadData, postcode, billRange, tag: "🔥 Hot Lead - Contact ASAP" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar isDark={isDark} onToggleTheme={() => setIsDark(d => !d)} />
      {step === "hero" && <HeroSection onSubmitPostcode={handlePostcode} />}
      {step === "bill" && <BillStep onSelect={handleBill} />}
      {step === "lead" && <LeadCaptureStep onSubmit={handleLead} />}
      {step === "results" && (
        <ResultsPage
          billRange={billRange}
          phone={leadData.phone}
          onHotLead={handleHotLead}
        />
      )}
    </div>
  );
};

export default Index;
