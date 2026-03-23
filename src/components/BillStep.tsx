import { ChevronRight } from "lucide-react";

interface BillStepProps {
  onSelect: (bill: string) => void;
}

const BILL_OPTIONS = [
  { label: "$100–200", sublabel: "Low usage household" },
  { label: "$200–300", sublabel: "Average household" },
  { label: "$300–400", sublabel: "Above average usage" },
  { label: "$400–500", sublabel: "High usage household" },
  { label: "$500+", sublabel: "Very high usage" },
];

const BillStep = ({ onSelect }: BillStepProps) => {
  return (
    <section className="min-h-screen flex items-center justify-center px-6 py-20 bg-background">
      <div className="max-w-lg w-full">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">1</div>
            <div className="w-16 h-0.5 bg-primary" />
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-white">2</div>
            <div className="w-16 h-0.5 bg-foreground/20" />
            <div className="w-7 h-7 rounded-full border border-foreground/20 flex items-center justify-center text-xs font-bold text-foreground/30">3</div>
          </div>
        </div>

        <div className="text-center mb-8">
          <p className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Step 2 of 3</p>
          <h2 className="text-2xl md:text-3xl font-black text-foreground">
            What's your monthly electricity bill?
          </h2>
          <p className="text-foreground/50 mt-2 text-sm">This helps us calculate your incentive estimate</p>
        </div>

        <div className="flex flex-col gap-3">
          {BILL_OPTIONS.map((option) => (
            <button
              key={option.label}
              onClick={() => onSelect(option.label)}
              className="group w-full flex items-center justify-between py-4 px-5 rounded-xl border border-foreground/10 bg-foreground/5 hover:bg-primary/10 hover:border-primary transition-all duration-200"
            >
              <div className="text-left">
                <p className="text-foreground font-semibold text-base group-hover:text-primary transition-colors">{option.label}</p>
                <p className="text-foreground/40 text-xs mt-0.5">{option.sublabel}</p>
              </div>
              <ChevronRight size={18} className="text-foreground/30 group-hover:text-primary transition-colors flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BillStep;
