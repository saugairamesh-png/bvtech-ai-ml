import React from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Sliders,
  Network,
  Gamepad2,
  Cpu,
  Languages,
  Activity,
  Database,
  ArrowRight,
  ShieldCheck,
  Eye,
} from "lucide-react";

interface CategoryViewProps {
  onSelect: (category: string) => void;
  onBack: () => void;
  locale?: string;
}

interface CategoryCard {
  id: string;
  title: string;
  icon: React.ReactNode;
  desc: string;
  color: string;
}

export const CategoryView: React.FC<CategoryViewProps> = ({ onSelect, onBack, locale }) => {
  const categories: CategoryCard[] = [
    {
      id: "supervised",
      title: "Supervised Learning",
      icon: <Sliders size={32} />,
      desc: "Train models on labeled datasets for classification and regression tasks.",
      color: "from-blue-500/10 to-blue-600/10 border-blue-500/30 text-blue-400",
    },
    {
      id: "unsupervised",
      title: "Unsupervised Learning",
      icon: <Network size={32} />,
      desc: "Discover hidden patterns, structures, and clusters in unlabeled data.",
      color: "from-purple-500/10 to-purple-600/10 border-purple-500/30 text-purple-400",
    },
    {
      id: "reinforcement",
      title: "Reinforcement Learning",
      icon: <Gamepad2 size={32} />,
      desc: "Train intelligent virtual agents to execute optimal decisions via feedback rewards.",
      color: "from-orange-500/10 to-orange-600/10 border-orange-500/30 text-orange-400",
    },
    {
      id: "deep-learning",
      title: "Deep Learning",
      icon: <Cpu size={32} />,
      desc: "Formulate advanced multi-node neural networks for complex high-dimensional pattern recognition.",
      color: "from-violet-500/10 to-violet-600/10 border-violet-500/30 text-violet-400",
    },
    {
      id: "nlp",
      title: "Natural Language Processing",
      icon: <Languages size={32} />,
      desc: "Analyze textual contexts, configure sub-tokenizers, attention heads, or BERT transformers.",
      color: "from-pink-500/10 to-pink-600/10 border-pink-500/30 text-pink-400",
    },
    {
      id: "computer-vision",
      title: "Computer Vision",
      icon: <Eye size={32} />,
      desc: "Extract features from spatial structures, optimize convolution matrices, and detect visual patterns.",
      color: "from-emerald-500/10 to-emerald-600/10 border-emerald-500/30 text-emerald-400",
    },
  ];

  const bottomStats = [
    { icon: <TrendingUpIcon size={16} />, title: "DATA SYNC", value: "STABLE" },
    { icon: <Cpu size={16} />, title: "NEURAL LOAD", value: "14.2%" },
    { icon: <Database size={16} />, title: "GPU ACCEL", value: "ENABLED" },
  ];

  return (
    <motion.div
      id="architecture-select"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 flex flex-col max-w-6xl mx-auto w-full space-y-8"
    >
      {/* Return Button */}
      <button
        type="button"
        id="back-analysis-btn"
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors w-fit group font-mono text-xs uppercase tracking-widest cursor-pointer border-none bg-transparent"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        <span>Return to Analysis</span>
      </button>

      {/* Title */}
      <div className="space-y-2 text-left font-sans">
        <h2 className="text-4xl font-light tracking-tight text-white uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          Architecture Selection
        </h2>
        <p className="text-slate-400 font-mono text-xs uppercase tracking-widest leading-loose">
          Select neural architecture category for model synthesis
        </p>
      </div>

      {/* Grid of categories (3 columns on medium/large screens for symmetry) */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
        {categories.map((cat, idx) => (
          <motion.button
            key={cat.id}
            type="button"
            id={`select-cat-${cat.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(cat.id)}
            className={`glass-card border p-8 flex flex-col items-center text-center gap-6 group relative overflow-hidden bg-gradient-to-br min-h-[300px] cursor-pointer rounded-2xl ${cat.color}`}
          >
            <div className="absolute inset-0 bg-black/65 -z-10" />
            
            {/* Visual Icon Box */}
            <div className="w-16 h-16 rounded-2xl bg-[#0a0a0f] flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(99,102,241,0.05)] border border-indigo-500/25">
              {cat.icon}
            </div>

            {/* Labels and descriptive elements */}
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <h3 className="text-lg font-semibold tracking-tight text-white uppercase">
                {cat.title}
              </h3>
              <p className="text-[10px] text-slate-500 font-mono leading-relaxed uppercase">
                {cat.desc}
              </p>
            </div>

            {/* Footer card line */}
            <div className="mt-auto pt-4 w-full border-t border-white/5 flex items-center justify-between text-[8px] font-mono text-indigo-400/80 uppercase">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={11} /> OPTIMIZED
              </span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.button>
        ))}
      </div>

      {/* Bottom system status cards */}
      <div className="grid md:grid-cols-3 gap-6 pt-8 font-sans">
        {bottomStats.map((stat, i) => (
          <div
            key={i}
            className="glass-card p-4 flex items-center justify-between border border-white/5 rounded-xl text-left bg-black/20"
          >
            <div className="flex items-center gap-3 font-sans">
              <div className="text-indigo-400/60">
                {stat.icon}
              </div>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                {stat.title}
              </span>
            </div>
            <span className="text-xs font-bold font-mono text-indigo-400">
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// Quick inline icon component to avoid mismatch
const TrendingUpIcon = ({ size }: { size: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
);
