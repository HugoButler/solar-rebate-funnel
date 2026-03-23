import { useState, useEffect } from "react";
import solarGraphic from "@/assets/solar-graphic-hero.webp";
import pointerImg from "@/assets/pointer.png";

interface HeroSectionProps {
  onSubmitPostcode: (postcode: string) => void;
}

const HeroSection = ({ onSubmitPostcode }: HeroSectionProps) => {
  const [postcode, setPostcode] = useState("");
  const [count, setCount] = useState(3412);
  const [lastUpdated, setLastUpdated] = useState("13 minutes ago");
  const [shaking, setShaking] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCount(3413);
      setLastUpdated("1 minute ago");
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }, 6000);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (postcode.length === 4) {
      onSubmitPostcode(postcode);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      <style>{`
        @keyframes cursorDrift {
          0%   { transform: translate(60px, -80px) scale(1);   opacity: 0; }
          15%  { opacity: 1; }
          55%  { transform: translate(0px, 0px) scale(1);      opacity: 1; }
          65%  { transform: translate(0px, 0px) scale(0.82);   opacity: 1; }
          72%  { transform: translate(0px, 0px) scale(1);      opacity: 1; }
          88%  { transform: translate(0px, 0px) scale(1);      opacity: 0.6; }
          100% { transform: translate(0px, 0px) scale(1);      opacity: 0; }
        }
        @keyframes ripple {
          0%   { transform: scale(0); opacity: 0.5; }
          100% { transform: scale(2.8); opacity: 0; }
        }
        .cursor-animate {
          animation: cursorDrift 2.6s ease-in-out 1.2s infinite;
          pointer-events: none;
        }
        .ripple-animate {
          animation: ripple 0.5s ease-out 3s infinite;
        }
      `}</style>

      <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
        {/* Urgency badge */}
        <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/40 rounded-full px-4 py-1.5 mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="text-primary text-xs font-bold uppercase tracking-wider">Offer ends May 1, 2026</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 text-foreground leading-[1.1]">
          Check Your Solar<br />
          <span className="text-primary">Incentive Eligibility</span>
        </h1>

        <p className="text-foreground/70 text-base md:text-lg mb-8 font-medium">
          See how much the government could be paying you — takes 30 seconds.
        </p>

        <form onSubmit={handleSubmit} className="max-w-sm mx-auto mb-6">
          <img
            src={solarGraphic}
            alt="Solar system graphic"
            className="w-full mx-auto mb-4 drop-shadow-lg"
          />
          <label className="block text-foreground/50 text-xs font-semibold uppercase tracking-widest mb-2 text-center">
            Enter Your Postcode
          </label>

          {/* Input wrapper with animated cursor on mobile */}
          <div className="relative mb-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={postcode}
              onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ""))}
              onFocus={() => setInputFocused(true)}
              placeholder="e.g. 4000"
              className="w-full text-center text-3xl font-black py-4 px-6 rounded-xl bg-foreground/10 text-foreground placeholder:text-foreground/25 border border-foreground/20 focus:outline-none focus:border-primary focus:bg-foreground/15 transition-all"
            />

            {/* Animated cursor — mobile only, hides once user starts typing */}
            {postcode.length === 0 && !inputFocused && (
              <div className="md:hidden absolute bottom-3 right-6 cursor-animate">
                {/* Ripple */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full bg-primary/40 ripple-animate" />
                </div>
                <img src={pointerImg} alt="" width="32" height="32" />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={postcode.length !== 4}
            className="w-full py-4 px-8 rounded-xl bg-primary text-white font-bold text-lg uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_4px_24px_rgba(237,118,6,0.4)]"
          >
            Check My Incentive →
          </button>
        </form>

        {/* Social proof */}
        <p className={`text-foreground/60 text-sm ${shaking ? 'animate-shake' : ''}`}>
          <span className="font-bold text-foreground">{count.toLocaleString()}</span> Queensland homeowners checked this month
          <span className="text-foreground/30 mx-2">·</span>
          <span className="text-green-500 text-xs">
            Last updated: {lastUpdated}
          </span>
        </p>
      </div>
    </section>
  );
};

export default HeroSection;
