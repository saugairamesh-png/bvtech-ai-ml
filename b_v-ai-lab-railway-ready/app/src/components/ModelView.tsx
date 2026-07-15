import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Search, Cpu, ArrowRight, ShieldAlert } from "lucide-react";

interface ModelViewProps {
  category: string;
  cores: number;
  setCores: (cores: number) => void;
  onSelect: (modelName: string) => void;
  onBack: () => void;
}

export const ModelView: React.FC<ModelViewProps> = ({
  category,
  cores,
  setCores,
  onSelect,
  onBack,
}) => {
  const [search, setSearch] = useState("");

  const modelRegistry: Record<string, string[]> = {
    supervised: [
      "Linear Regression",
      "Logistic Regression",
      "Decision Tree",
      "Random Forest",
      "SVM (Support Vector Machine)",
      "KNN (K-Nearest Neighbors)",
      "Naive Bayes Classifier",
      "Gradient Boosting Classifier",
      "XGBoost Optimizer",
      "LightGBM Predictor",
      "CatBoost Regressor",
      "Artificial Neural Net",
    ],
    unsupervised: [
      "K-Means Clustering",
      "Hierarchical Agglomerative",
      "DBSCAN Spatial Clustering",
      "Gaussian Mixture Cluster",
      "PCA Dimensionality Sync",
      "t-SNE Visual Projection",
      "Apriori Pattern Mining",
      "ECLAT Association Mining",
    ],
    reinforcement: [
      "Q-Learning Solver",
      "DQN (Deep Q-Network)",
      "SARSA Agent State-Policy",
      "Policy Gradient Optimizer",
      "Actor-Critic Synthesizer",
    ],
    "deep-learning": [
      "Dense Feedforward ANN",
      "Convolutional Neural Net (CNN)",
      "Recurrent Neural Net (RNN)",
      "LSTM (Long Short-Term Memory)",
      "GRU Neural Estimator",
      "Transformers (GPT-like Model)",
    ],
    nlp: [
      "Bi-directional LSTM (Text-Class)",
      "BERT Fine-tuning Pipeline",
      "Word2Vec Embedding Projection",
      "TF-IDF & Naive Bayes Pipeline",
      "Transformer Attention Head",
      "GPT Custom Subword Tokenizer",
    ],
    "computer-vision": [
      "Convolutional Neural Net (CNN)",
      "ResNet-50 Image Classifier",
      "YOLOv8 Object Detector",
      "Vision Transformer (ViT)",
      "U-Net Image Segmenter",
      "MobileNet Feature Extractor",
    ],
  };

  const modelList = modelRegistry[category] || [];
  const filteredModels = modelList.filter((model) =>
    model.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      id="model-selection-view"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col max-w-5xl mx-auto w-full space-y-8"
    >
      {/* Back button */}
      <button
        type="button"
        id="back-category-btn"
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors w-fit group font-mono text-xs uppercase tracking-widest cursor-pointer border-none bg-transparent"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        <span>Return to Categories</span>
      </button>

      {/* Header and Search bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 font-sans">
        <div className="space-y-2 text-left">
          <h2 className="text-4xl font-light tracking-tight text-white uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            Model Selection
          </h2>
          <p className="text-slate-400 font-mono text-xs uppercase tracking-widest leading-loose">
            Available algorithms for{" "}
            <span className="text-indigo-400 font-bold uppercase">
              {category.replace("-", " ")}
            </span>
          </p>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            id="model-search-field"
            placeholder="Search models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#0a0a0a] border border-white/5 rounded-full py-2.5 pl-10 pr-4 text-xs font-mono text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder-white/20 min-w-[220px]"
          />
        </div>
      </div>

      {/* Models list grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 font-sans">
        {filteredModels.map((model, idx) => {
          // Stable random latency & accuracy simulation based on model name characters
          const charSum = model.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
          const latency = 12 + (charSum % 15);
          const accuracy = 90 + (charSum % 9);

          return (
            <motion.button
              key={model}
              type="button"
              id={`select-model-${idx}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect(model)}
              className="glass-card border border-white/5 p-5 flex items-center justify-between group hover:bg-indigo-500/5 hover:border-indigo-500/15 transition-all text-left rounded-xl cursor-pointer bg-transparent"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/5 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/15 group-hover:border-indigo-500/35 transition-all shadow-md shrink-0">
                  <Cpu size={18} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold tracking-tight text-white uppercase group-hover:text-indigo-400 transition-colors">
                    {model}
                  </h3>
                  <div className="flex items-center gap-2 font-mono text-[9px] text-slate-500 uppercase">
                    <span>Latency: {latency}ms</span>
                    <div className="w-1 h-1 rounded-full bg-indigo-500/40" />
                    <span>Accuracy: {accuracy}%+</span>
                  </div>
                </div>
              </div>
              <ArrowRight size={18} className="text-white/10 group-hover:text-indigo-400/80 transition-colors shrink-0" />
            </motion.button>
          );
        })}
      </div>

      {/* Computational Resource Allocation / Core selection */}
      <div className="glass-card p-6 border border-white/5 bg-black/40 rounded-2xl text-left font-sans space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
              <Cpu size={20} className="animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Computational Resource Allocation
              </h4>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest mt-0.5">
                Target up to 10 active CPU Cores
              </p>
            </div>
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex gap-2 items-center">
            <span className="text-[9px] font-mono text-slate-500 uppercase mr-1">Presets:</span>
            {[2, 4, 8, 10].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setCores(num);
                  localStorage.setItem("system_cores", num.toString());
                }}
                className={`px-2 py-1 text-[9px] font-mono font-bold rounded-lg transition-all border cursor-pointer ${
                  cores === num
                    ? "bg-indigo-500 border-indigo-400 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)]"
                    : "bg-[#0d0d0d] border-white/5 text-slate-400 hover:text-white hover:border-white/10"
                }`}
              >
                {num} Cores
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-center">
          {/* Interactive slider element */}
          <div className="md:col-span-2 space-y-2">
            <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              <span>Min Allocation (1 Core)</span>
              <span className="text-indigo-400 font-bold">Selected: {cores} Cores</span>
              <span>Max Allocation (10 Cores)</span>
            </div>
            <div className="relative flex items-center">
              <input
                type="range"
                id="cores-allocation-slider"
                min="1"
                max="10"
                value={cores}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setCores(val);
                  localStorage.setItem("system_cores", val.toString());
                }}
                className="w-full h-1.5 bg-[#0a0a0a] rounded-lg appearance-none cursor-pointer accent-indigo-500 border border-white/5"
              />
            </div>
          </div>

          {/* Active load status message */}
          <div className="p-3 bg-[#0d0d0d] border border-white/5 rounded-xl font-mono space-y-1">
            <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">
              THREADING REGIME
            </div>
            <div className="text-[10px] text-indigo-400 font-bold uppercase">
              {cores === 1 && "Single-threaded model"}
              {cores >= 2 && cores <= 4 && "Multi-core threaded vector"}
              {cores >= 5 && cores <= 8 && "Distributed local parallelization"}
              {cores >= 9 && "Hyper-threading saturation"}
            </div>
            <p className="text-[8px] text-slate-500 leading-normal uppercase">
              {cores === 1 && "Minimal processing footprint. Slower synthesis times."}
              {cores >= 2 && cores <= 4 && "Optimized standard allocation. Safe thermal margins."}
              {cores >= 5 && cores <= 8 && "High-performance processing. Expedited training runs."}
              {cores >= 9 && "Maximum CPU utilization. Saturated parallel core execution pipelines."}
            </p>
          </div>
        </div>
      </div>

      {/* Auto tuning footer warning panel */}
      <div className="glass-card p-6 border border-white/5 bg-black/40 flex items-center gap-6 rounded-2xl text-left font-sans">
        <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0 p-3 shadow-inner">
          <ShieldAlert size={24} />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white font-sans">
            Model Auto-Optimization Tuning
          </h4>
          <p className="text-[10px] text-slate-400 font-mono leading-normal uppercase">
            All selected models undergo hyperparameter optimization and cross-validation automatically using system's proprietary gradient backpropagation rules to maximize scoring.
          </p>
        </div>
      </div>
    </motion.div>
  );
};
