import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList, CartesianGrid } from "recharts";
import { TrendingUp, TrendingDown, Play, X, CheckCircle2 } from "lucide-react";
import solarRoof from "@/assets/solar-roof.jpg";
import googleReviews from "@/assets/google-reviews.svg";
import resultsBgDesktop from "@/assets/results-bg-desktop.webp";
import resultsBgMobile from "@/assets/results-bg-mobile.webp";
import solarGraphic from "@/assets/solar-graphic.png";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface ResultsPageProps {
  billRange: string;
  phone: string;
  onHotLead: () => void;
}

const SAVINGS_MAP: Record<string, number> = {
  "$100–200": 900,
  "$200–300": 1500,
  "$300–400": 2100,
  "$400–500": 2700,
  "$500+": 3300,
};

const BILL_AMOUNT_MAP: Record<string, number> = {
  "$100–200": 150,
  "$200–300": 250,
  "$300–400": 350,
  "$400–500": 450,
  "$500+": 600,
};

// System size (kW) recommended per bill range
const SYSTEM_SIZE_MAP: Record<string, number> = {
  "$100–200": 3,
  "$200–300": 5,
  "$300–400": 6.6,
  "$400–500": 8,
  "$500+": 10,
};

// STC rebate calculation — Queensland Zone 2 (rating 1.536), $40/STC
// Deeming period: 5 years in 2026, drops to 4 years Jan 1 2027
const STC_ZONE = 1.536;
const STC_PRICE = 40;
function calcRebate(kw: number, deemingYears: number): number {
  return Math.floor(STC_ZONE * deemingYears * kw) * STC_PRICE;
}

// Battery size (kWh) paired with each system size
const BATTERY_SIZE_MAP: Record<string, number> = {
  "$100–200": 6.5,
  "$200–300": 10,
  "$300–400": 13,
  "$400–500": 13,
  "$500+": 13,
};
// Battery rebate: STC-based. Before May 1: 8.4 STCs/kWh × $40 = $336/kWh
// After May 1: STC factor drops to 6.8 → 6.8 × $40 = $272/kWh (≤14kWh, 100% tier)
// Source: DCCEEW Cheaper Home Batteries Program / CER, Feb 2026
const BATTERY_RATE_NOW = 336;
const BATTERY_RATE_AFTER = 272;
function calcBatteryRebate(kwh: number, rate: number): number {
  return Math.round((kwh * rate) / 100) * 100;
}

const ResultsPage = ({ billRange, phone, onHotLead }: ResultsPageProps) => {
  const [hotLeadSent, setHotLeadSent] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const annualSavings = SAVINGS_MAP[billRange] || 1500;
  const monthlyBill = BILL_AMOUNT_MAP[billRange] || 250;
  const withSolarBill = Math.max(monthlyBill - Math.round(annualSavings / 12), 15);
  const systemKw = SYSTEM_SIZE_MAP[billRange] || 6.6;
  const solarRebate = calcRebate(systemKw, 5);
  const batteryKwh = BATTERY_SIZE_MAP[billRange] || 10;
  const batteryRebateNow = calcBatteryRebate(batteryKwh, BATTERY_RATE_NOW);
  const batteryRebateAfter = calcBatteryRebate(batteryKwh, BATTERY_RATE_AFTER);
  const totalRebateNow = solarRebate + batteryRebateNow;
  const totalRebateAfter = solarRebate + batteryRebateAfter;
  const batteryRebateLoss = batteryRebateNow - batteryRebateAfter;

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const deadline = new Date('2026-05-01T00:00:00');
    const tick = () => {
      const diff = deadline.getTime() - Date.now();
      if (diff <= 0) { setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 }); return; }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleHotLead = () => {
    onHotLead();
    setHotLeadSent(true);
    setShowThankYou(true);
  };

  const ClaimButton = ({ size = "lg" }: { size?: "md" | "lg" }) => (
    <button
      onClick={handleHotLead}
      disabled={hotLeadSent}
      className={`inline-flex items-center gap-2 rounded-xl bg-primary text-white font-bold uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-60 shadow-[0_4px_24px_rgba(237,118,6,0.4)] animate-subtle-bounce disabled:animate-none ${
        size === "lg" ? "py-4 px-10 text-lg" : "py-3.5 px-8 text-base"
      }`}
    >
      {hotLeadSent ? (
        <><CheckCircle2 size={20} /> Incentive Claimed</>
      ) : (
        "Claim My Incentive →"
      )}
    </button>
  );

  return (
    <div className="bg-background">
      {/* ── Hero Estimate Section ── */}
      <section className="relative py-16 md:py-24 px-6 overflow-hidden bg-background">
        <div className="relative max-w-5xl mx-auto">

          {/* MOBILE LAYOUT */}
          <div className="flex flex-col items-center md:hidden text-center">
            <p className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Your Estimate</p>
            <h2 className="text-3xl font-black text-foreground uppercase tracking-tight mb-6">
              Your Solar<br /><span className="text-primary">Incentive Estimate</span>
            </h2>

            <div className="w-full max-w-[300px] mb-4">
              <div className="bg-green-500 rounded-2xl px-6 py-5 mb-3 text-center shadow-[0_8px_32px_rgba(34,197,94,0.3)]">
                <p className="text-white/80 text-xs uppercase tracking-widest font-bold mb-1">Total Incentive Now ({systemKw}kW + Battery)</p>
                <p className="text-5xl font-black text-white">${totalRebateNow.toLocaleString()}</p>
              </div>

              <div className="border border-red-500/30 bg-red-500/10 rounded-2xl px-4 py-3 text-center">
                <p className="text-red-400 text-[10px] uppercase tracking-widest font-extrabold mb-1">After May 1, 2026</p>
                <p className="text-3xl font-black text-red-400">${totalRebateAfter.toLocaleString()}</p>
                <p className="text-red-400/60 text-[10px] mt-0.5">−${batteryRebateLoss.toLocaleString()} if you wait</p>
              </div>
            </div>

            <div className="relative w-full flex justify-center mb-6">
              <img src={solarGraphic} alt="Solar savings graphic" className="w-full max-w-[320px] drop-shadow-2xl" />
            </div>

            <p className="text-foreground/60 text-sm mb-4">Get our solar specialists to confirm your eligibility.</p>
            <ClaimButton size="lg" />
          </div>

          {/* DESKTOP LAYOUT */}
          <div className="hidden md:flex flex-row items-center gap-12">
            <div className="flex-1 text-left">
              <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3">Your Estimate</p>
              <h2 className="text-5xl font-black text-foreground uppercase tracking-tight mb-8 leading-tight">
                Your Solar<br /><span className="text-primary">Incentive Estimate</span>
              </h2>

              <div className="bg-green-500 rounded-2xl px-8 py-6 mb-4 shadow-[0_8px_40px_rgba(34,197,94,0.3)] inline-block w-full">
                <p className="text-white/80 text-sm uppercase tracking-widest font-bold mb-1">Total Incentive Now — {systemKw}kW + Battery</p>
                <p className="text-7xl font-black text-white">${totalRebateNow.toLocaleString()}</p>
              </div>

              <div className="border border-red-500/30 bg-red-500/10 rounded-2xl px-8 py-5 mb-8 inline-block w-full">
                <p className="text-red-400 text-sm uppercase tracking-widest font-extrabold mb-1">After May 1, 2026</p>
                <p className="text-5xl font-black text-red-400">${totalRebateAfter.toLocaleString()}</p>
                <p className="text-red-400/60 text-sm mt-1">−${batteryRebateLoss.toLocaleString()} if you wait</p>
              </div>

              <p className="text-foreground/60 mb-6">Get our solar specialists to confirm your eligibility.</p>
              <ClaimButton size="lg" />
            </div>

            <div className="flex-1 flex items-center justify-center">
              <img src={solarGraphic} alt="Solar savings graphic" className="w-full max-w-[420px] drop-shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust / Stats Section ── */}
      <section className="py-16 md:py-20 px-6 bg-background">
        <div className="max-w-5xl mx-auto">
          {/* Google reviews */}
          <div className="flex flex-col items-center mb-8">
            <p className="text-foreground/40 text-xs uppercase tracking-widest font-bold mb-4">Trusted by Queensland homeowners</p>
            <div className="flex items-center gap-4 w-full justify-center">
              <div>
                <p className="text-4xl md:text-5xl font-black text-foreground">143+</p>
                <p className="text-foreground/50 text-sm font-semibold">5-star reviews</p>
              </div>
              <img src={googleReviews} alt="Google Reviews" className="h-12 md:h-14" />
            </div>
          </div>

          {/* Video testimonial */}
          <div className="flex justify-center mb-12">
            <div className="relative w-full">
              <div className="absolute inset-0 bg-primary/15 blur-[60px] rounded-full" />
              <button
                onClick={() => setVideoOpen(true)}
                className="relative rounded-2xl overflow-hidden shadow-lg group aspect-video w-full cursor-pointer border border-foreground/10 hover:border-primary transition-colors"
              >
                <video
                  src="/videos/testimonial.webm"
                  poster="/images/testimonial-poster.webp"
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <div className="bg-primary text-white rounded-full p-4 shadow-lg shadow-primary/40">
                    <Play size={26} fill="currentColor" />
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-8">
            {[
              { value: "5,000+", label: "Solar installs across Queensland" },
              { value: "12+", label: "Years of industry experience" },
              { value: "98%", label: "Customer satisfaction rate" },
            ].map((stat) => (
              <div key={stat.value} className="flex items-center md:flex-col md:text-center gap-4 md:gap-0 border border-foreground/10 rounded-2xl px-5 py-4 md:p-6 bg-foreground/5">
                <p className="text-3xl md:text-4xl font-black text-primary md:mb-1 flex-shrink-0">{stat.value}</p>
                <p className="text-foreground/50 text-sm md:text-xs uppercase tracking-wider font-semibold leading-tight">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Electricity Prices Section ── */}
      <section className="relative py-16 md:py-24 px-6 bg-background">


        <div className="max-w-3xl mx-auto text-center">
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3">The hard truth</p>
          <h3 className="text-2xl md:text-4xl font-black text-foreground mb-3 leading-tight">
            What Your Next 15 Years<br />
            <span className="text-primary">Look Like With Solar.</span>
          </h3>
          <p className="text-foreground/50 mb-10 max-w-lg mx-auto">
            Electricity prices rise every year. See exactly how much you'll pay — with and without solar.
          </p>

          {/* Cumulative cost chart */}
          {(() => {
            const cum = (monthly: number, years: number) =>
              Math.round(monthly * 12 * ((Math.pow(1.05, years) - 1) / 0.05));
            const chartData = [
              { period: "5 Years",  without: cum(monthlyBill, 5),  with: cum(withSolarBill, 5) },
              { period: "10 Years", without: cum(monthlyBill, 10), with: cum(withSolarBill, 10) },
              { period: "15 Years", without: cum(monthlyBill, 15), with: cum(withSolarBill, 15) },
            ];
            const saved15 = chartData[2].without - chartData[2].with;
            const fmt = (v: number) => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`;
            const makeLabel = (color: string, bg: string) => (props: any) => {
              const { x, y, width, value } = props;
              const label = fmt(value);
              const pw = label.length * 9 + 16;
              const ph = 22;
              const rawCx = x + width / 2;
              const cx = Math.max(pw / 2 + 2, rawCx);
              return (
                <g overflow="visible">
                  <rect x={cx - pw/2} y={y - ph - 6} width={pw} height={ph} rx={5} fill={bg} />
                  <text x={cx} y={y - ph/2 - 6 + 8} textAnchor="middle" fontSize={13} fontWeight={800} fill={color}>{label}</text>
                </g>
              );
            };
            return (
              <div className="mb-10">
                {/* Legend */}
                <div className="flex gap-6 mb-6 justify-center">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                    <span className="text-xs font-semibold text-foreground/50">Without Solar</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />
                    <span className="text-xs font-semibold text-foreground/50">With Solar</span>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={320} style={{ overflow: 'visible' }}>
                  <BarChart data={chartData} barCategoryGap="30%" barGap={4} margin={{ top: 36, right: 24, left: 36, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="rgba(128,128,128,0.12)" strokeDasharray="4 4" />
                    <XAxis
                      dataKey="period"
                      tick={{ fontSize: 14, fontWeight: 700 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis hide />
                    <Tooltip
                      formatter={(value: number, name: string) => [
                        `$${value.toLocaleString()}`,
                        name === "without" ? "Without Solar" : "With Solar",
                      ]}
                      contentStyle={{
                        background: "#141414",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: 10,
                        fontSize: 13,
                        color: "#fff",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                      }}
                      cursor={{ fill: "rgba(128,128,128,0.06)" }}
                    />
                    <Bar dataKey="without" fill="#ef4444" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="without" content={makeLabel("#fff", "#ef4444")} />
                    </Bar>
                    <Bar dataKey="with" fill="#22c55e" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="with" content={makeLabel("#fff", "#22c55e")} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>

                <p className="text-center text-foreground/30 text-[11px] mt-1 mb-6">
                  Assumes 5% annual electricity price increase
                </p>

                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl px-6 py-4 text-center">
                  <p className="text-green-400 font-black text-2xl">${saved15.toLocaleString()} <span className="text-base font-semibold text-green-400/70">saved over 15 years</span></p>
                  <p className="text-foreground/40 text-sm mt-1">That's <span className="text-green-400 font-bold">${annualSavings.toLocaleString()}/year</span> back in your pocket, every year.</p>
                </div>
              </div>
            );
          })()}
        </div>

      </section>

      {/* ── Final CTA Section ── */}
      <section className="relative py-20 px-6 overflow-hidden bg-background">

        <div className="relative max-w-2xl mx-auto text-center">

          {/* Urgency pill */}
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping inline-block" />
            <p className="text-primary text-xs font-bold uppercase tracking-widest">Battery Incentive Changing May 1, 2026</p>
          </div>

          <h3 className="text-3xl md:text-5xl font-black text-foreground mb-3 leading-tight">
            This Offer<br /><span className="text-primary">Won't Last</span>
          </h3>
          <p className="text-foreground/50 mb-8 text-sm md:text-base">
            Your total incentive drops from <span className="text-green-500 font-bold">${totalRebateNow.toLocaleString()}</span> to <span className="text-red-400 font-bold">${totalRebateAfter.toLocaleString()}</span> on <span className="text-foreground font-semibold">May 1, 2026</span> — a <span className="text-primary font-bold">${batteryRebateLoss.toLocaleString()} loss</span> for every homeowner who waits.
          </p>

          {/* Countdown timer */}
          <div className="grid grid-cols-4 gap-2 md:gap-4 max-w-sm mx-auto mb-10">
            {[
              { value: timeLeft.days, label: 'Days' },
              { value: timeLeft.hours, label: 'Hours' },
              { value: timeLeft.minutes, label: 'Mins' },
              { value: timeLeft.seconds, label: 'Secs' },
            ].map(({ value, label }) => (
              <div key={label} className="bg-foreground/5 border border-foreground/10 rounded-xl py-3 px-1">
                <p className="text-3xl md:text-4xl font-black text-foreground tabular-nums leading-none">
                  {String(value).padStart(2, '0')}
                </p>
                <p className="text-foreground/40 text-[10px] uppercase tracking-widest font-bold mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Bullet points */}
          <div className="flex flex-col gap-3 max-w-sm mx-auto mb-10 text-left">
            {[
              { text: `Install before May 1 and claim $${totalRebateNow.toLocaleString()} total incentive — drops to $${totalRebateAfter.toLocaleString()} after`, bold: true },
              { text: `You lose $${batteryRebateLoss.toLocaleString()} by waiting — the battery incentive is cut on May 1`, bold: false },
              { text: 'Solar incentives also reduce every January — the scheme ends entirely by 2030', bold: false },
            ].map((item) => (
              <div key={item.text} className="flex items-start gap-3 bg-foreground/5 border border-foreground/10 rounded-xl px-4 py-3">
                <span className="text-primary font-black text-sm mt-0.5 flex-shrink-0">✓</span>
                <span className={`text-sm ${item.bold ? 'text-foreground font-semibold' : 'text-foreground/60'}`}>{item.text}</span>
              </div>
            ))}
          </div>

          <p className="text-foreground text-xl md:text-2xl font-black mb-6 uppercase tracking-wide leading-snug">
            Lock in your{" "}
            <span className="text-green-400">${annualSavings.toLocaleString()}/year</span>{" "}
            in savings —<br />
            <span className="text-primary">claim your incentive today.</span>
          </p>

          <ClaimButton size="lg" />

          <p className="text-foreground/25 text-xs mt-4">
            Our solar specialists will confirm your eligibility — no obligation.
          </p>
        </div>
      </section>

      {/* Thank You Modal */}
      {showThankYou && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowThankYou(false)}
          />
          <div className="relative bg-background border border-foreground/10 rounded-3xl p-8 md:p-10 max-w-sm w-full text-center shadow-2xl">
            <button
              onClick={() => setShowThankYou(false)}
              className="absolute top-4 right-4 text-foreground/30 hover:text-foreground/60 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={32} className="text-green-400" />
            </div>

            <h3 className="text-2xl font-black text-foreground mb-2 uppercase tracking-tight">
              You're All Set!
            </h3>
            <p className="text-foreground/50 text-sm mb-6 leading-relaxed">
              One of our solar specialists will be in touch with you <span className="text-foreground font-semibold">ASAP</span> to confirm your incentive and answer any questions.
            </p>

            <button
              onClick={() => setShowThankYou(false)}
              className="w-full py-3 rounded-xl bg-primary text-white font-bold uppercase tracking-wider text-sm hover:brightness-110 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Video Modal */}
      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="max-w-4xl w-[95vw] p-0 bg-black border-none rounded-2xl overflow-hidden">
          <button
            onClick={() => setVideoOpen(false)}
            className="absolute top-3 right-3 z-10 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
          >
            <X size={18} />
          </button>
          <div className="aspect-square md:aspect-video w-full">
            <video
              src="/videos/testimonial.webm"
              poster="/images/testimonial-poster.webp"
              controls
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ResultsPage;
