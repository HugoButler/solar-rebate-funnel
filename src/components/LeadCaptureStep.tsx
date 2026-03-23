import { useState } from "react";
import { Lock } from "lucide-react";

interface LeadCaptureStepProps {
  onSubmit: (data: { name: string; phone: string; email: string }) => void;
}

function formatAusPhone(raw: string): string {
  // Strip everything except digits and leading +
  const digits = raw.replace(/\D/g, "");

  // Handle +61 or 61 prefix → normalise to 04XX
  let d = digits;
  if (d.startsWith("61") && d.length > 9) d = "0" + d.slice(2);

  // Format: 04XX XXX XXX  (mobile)  or  0X XXXX XXXX (landline)
  if (d.startsWith("04") || d.startsWith("05")) {
    const p1 = d.slice(0, 4);
    const p2 = d.slice(4, 7);
    const p3 = d.slice(7, 10);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  // Landline: 0X XXXX XXXX
  const p1 = d.slice(0, 2);
  const p2 = d.slice(2, 6);
  const p3 = d.slice(6, 10);
  return [p1, p2, p3].filter(Boolean).join(" ");
}

function isValidAusPhone(phone: string): boolean {
  const digits = phone.replace(/\s/g, "");
  // Must be 10 digits starting with 0, or +61/61 followed by 9 digits
  return /^(0[2-57-8]\d{8}|04\d{8}|05\d{8})$/.test(digits);
}

const LeadCaptureStep = ({ onSubmit }: LeadCaptureStepProps) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [email, setEmail] = useState("");

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatAusPhone(e.target.value);
    setPhone(formatted);
    setPhoneError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidAusPhone(phone)) {
      setPhoneError(true);
      return;
    }
    if (name && phone && email) {
      onSubmit({ name, phone, email });
    }
  };

  const inputClasses =
    "w-full py-3.5 px-4 rounded-xl border border-foreground/10 bg-foreground/5 text-foreground font-medium text-base focus:outline-none focus:border-primary focus:bg-foreground/10 transition-all placeholder:text-foreground/25";

  return (
    <section className="min-h-screen flex items-center justify-center px-6 py-20 bg-background">
      <div className="max-w-lg w-full">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">1</div>
            <div className="w-16 h-0.5 bg-primary" />
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">2</div>
            <div className="w-16 h-0.5 bg-primary" />
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">3</div>
          </div>
        </div>

        <div className="text-center mb-6">
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Final Step</p>
          <h2 className="text-2xl md:text-3xl font-black text-foreground">
            Your Incentive Estimate is Ready
          </h2>
          <p className="text-foreground/50 mt-2 text-sm">Enter your details to unlock your personalised estimate</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-6">
          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClasses}
            required
          />
          <div>
            <input
              type="tel"
              placeholder="Phone number"
              value={phone}
              onChange={handlePhoneChange}
              maxLength={12}
              className={`${inputClasses} ${phoneError ? "border-red-500 focus:border-red-500" : ""}`}
            />
            {phoneError && (
              <p className="text-red-500 text-xs mt-1 ml-1">Please enter a valid Australian phone number</p>
            )}
          </div>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClasses}
            required
          />
          <button
            type="submit"
            className="w-full py-4 px-8 rounded-xl bg-primary text-white font-bold text-lg uppercase tracking-wider hover:brightness-110 transition-all mt-1 shadow-[0_4px_24px_rgba(237,118,6,0.4)] animate-pulse-scale"
          >
            See My Incentive →
          </button>
        </form>

        {/* Blurred preview */}
        <div className="relative rounded-2xl overflow-hidden border border-foreground/10 bg-foreground/5 p-5">
          <div className="blur-sm select-none pointer-events-none">
            <div className="flex items-end justify-center gap-2 h-20 mb-3">
              {[30, 50, 65, 80, 100].map((h, i) => (
                <div
                  key={i}
                  className="w-8 rounded-t-md bg-primary/60"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <p className="text-xl font-black text-foreground text-center">$4,200</p>
            <p className="text-foreground/40 text-xs text-center mb-1">Estimated Solar Incentive</p>
            <p className="text-green-500 text-sm font-bold text-center">Save $1,500/year</p>
          </div>
          {/* Lock overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/60 backdrop-blur-[1px]">
            <div className="bg-primary rounded-full p-3 mb-2 shadow-lg shadow-primary/30">
              <Lock size={20} className="text-white" />
            </div>
            <p className="font-semibold text-foreground text-sm">Fill in your details to unlock</p>
          </div>
        </div>

        <p className="text-center text-foreground/25 text-xs mt-4">
          🔒 Your information is secure and will never be shared
        </p>
      </div>
    </section>
  );
};

export default LeadCaptureStep;
