import { Sun, Moon } from "lucide-react";
import logo from "@/assets/rural-solar-logo.png";

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const Navbar = ({ isDark, onToggleTheme }: NavbarProps) => {
  return (
    <nav className="bg-navbar py-3 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="w-10" />
        <img src={logo} alt="Rural Solar" className="h-12" />
        <button
          onClick={onToggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
