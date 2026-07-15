import React from "react";
import { motion } from "motion/react";
import { Sliders, Zap, Activity, Cpu, Database, Edit3 } from "lucide-react";
import { translate, getTranslatedText } from "../translations";

interface LandingViewProps {
  onStart: () => void;
  systemAcronym: string;
  bannerTitle: string;
  onOpenBranding: () => void;
  locale: string;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onStart,
  systemAcronym,
  bannerTitle,
  onOpenBranding,
  locale,
}) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12 py-12 relative w-full max-w-4xl">
      {/* Configure System Name Button */}
      <div className="absolute top-0 right-0 z-20">
        <button
          type="button"
          id="trigger-branding-panel-btn_top"
          onClick={onOpenBranding}
          className="flex items-center gap-2 px-4 py-2 text-[10px] font-mono font-bold tracking-widest text-indigo-400/80 border border-white/5 hover:border-indigo-500/30 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl transition-all uppercase cursor-pointer select-none group"
        >
          <Sliders
            size={12}
            className="group-hover:rotate-45 transition-transform duration-300 text-indigo-400"
          />
          <span>{translate("rebrand_identity", locale)}</span>
        </button>
      </div>

      {/* Verified Developer Resource Badge */}
      <div className="inline-block px-3 py-1 border border-indigo-500/30 bg-indigo-500/5 rounded-full text-[10px] uppercase tracking-[0.2em] font-sans font-bold text-indigo-400 animate-pulse">
        {getTranslatedText("Verified Resource Engine", locale)}
      </div>

      {/* Main Acronym Visual Block */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative group cursor-pointer"
        onClick={onOpenBranding}
        title="Click to rename system branding"
      >
        <div className="relative">
          <motion.div
            animate={{ rotateY: [0, 360], rotateX: [5, -5, 5] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="text-8xl md:text-9xl font-black tracking-tighter select-none font-mono"
          >
            <span className="relative z-10 bg-gradient-to-tr from-indigo-500 via-purple-400 to-indigo-100 bg-clip-text text-transparent drop-shadow-[0_0_50px_rgba(99,102,241,0.35)]">
              {systemAcronym}
            </span>
            <div className="absolute inset-0 blur-3xl bg-indigo-500/10 -z-10" />
          </motion.div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-8 border border-dashed border-indigo-500/20 rounded-full -z-10"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-16 border border-purple-500/10 rounded-full -z-10"
          />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10 backdrop-blur-[2px] rounded-full z-20">
            <span className="bg-[#141414] border border-white/5 text-indigo-300 text-[10px] font-mono tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1.5 uppercase font-bold shadow-[0_0_25px_rgba(99,102,241,0.2)] select-none">
              <Edit3 size={10} /> {getTranslatedText("Edit App Name", locale)}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Title block */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="space-y-6"
      >
        <h1
          onClick={onOpenBranding}
          className="text-3xl md:text-4xl font-sans font-light tracking-tight text-white leading-tight cursor-pointer hover:text-indigo-300 transition-colors select-none"
          title="Click to rename"
        >
          {getTranslatedText(bannerTitle, locale)}
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm tracking-wide font-normal leading-relaxed">
          {getTranslatedText("Access high-performance neural nodes, curated statistics extraction protocols, and interactive decision visualization graphs in one cohesive workspace.", locale)}
        </p>
      </motion.div>

      {/* Start Button styled in Elegant Dark Style (Pure White background, dark text) */}
      <motion.button
        id="landing-start-btn"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onStart}
        className="group relative px-10 py-4.5 bg-white hover:bg-slate-100 border-none text-black font-bold text-xs tracking-widest uppercase rounded-full overflow-hidden transition-all duration-300 cursor-pointer shadow-[0_10px_30px_rgba(255,255,255,0.12)] inline-flex items-center gap-2.5"
      >
        <span className="relative z-10 flex items-center gap-2">
          <Zap size={14} fill="currentColor" />
          {translate("start_analysis", locale)}
        </span>
      </motion.button>

      {/* Footer System Specs */}
      <div className="flex gap-8 pt-12">
        {[
          { icon: <Activity size={18} />, label: "V12 ENGINE" },
          { icon: <Zap size={18} />, label: "NEURAL CORE" },
          { icon: <Database size={18} />, label: "QUANTUM SYNC" },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 + i * 0.1 }}
            className="flex items-center gap-2 text-[10px] font-mono text-slate-500 tracking-widest uppercase font-bold"
          >
            <span className="text-indigo-400">{item.icon}</span>
            <span>{getTranslatedText(item.label, locale)}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
