import React, { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check, Download, FileText, Database, Cpu, Terminal, Sparkles } from "lucide-react";
import { Dataset } from "../types";
import { Z4e, J4e, X4e } from "../codeTemplates";

interface CodePreviewProps {
  modelName: string;
  dataset: Dataset;
}

export const CodePreview: React.FC<CodePreviewProps> = ({ modelName, dataset }) => {
  const [activeTab, setActiveTab] = useState<"clean" | "model" | "neural">("model");
  const [activeLang, setActiveLang] = useState<"python" | "python-tf" | "js">("python");
  const [copied, setCopied] = useState(false);

  // Generate template content
  let codeStr = "";
  if (activeTab === "clean") {
    codeStr = Z4e(dataset.columns, activeLang);
  } else if (activeTab === "neural") {
    codeStr = J4e(dataset.columns, dataset.type, activeLang);
  } else {
    codeStr = X4e(modelName, dataset.columns, dataset.type, activeLang);
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeStr);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleDownload = () => {
    const ext = activeLang.startsWith("python") ? "py" : "ts";
    const blob = new Blob([codeStr], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    let filename = `sms_${activeTab}_pipeline`;
    if (activeTab === "model") {
      filename += `_${modelName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    }
    link.download = `${filename}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getSubTitleText = () => {
    const langLabel = activeLang === "python"
      ? "Python (PyTorch) script"
      : activeLang === "python-tf"
      ? "Python (TensorFlow) script"
      : "TypeScript implementation";
    if (activeTab === "clean") return `Pure executable ${langLabel} for data validation, de-duplication, scaling, and null imputation.`;
    if (activeTab === "neural") return `Advanced feedforward multi-layer ${langLabel} representing structural backpropagation pipelines.`;
    return `Production-ready ${langLabel} compiling the selected ${modelName} model layout.`;
  };

  const getTabLabel = () => {
    const ext = activeLang.startsWith("python") ? "py" : "ts";
    if (activeTab === "clean") return `data_cleaning_protocol.${ext}`;
    if (activeTab === "neural") return `deep_neural_net_synapse.${ext}`;
    return `model_synthesis_${modelName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.${ext}`;
  };

  return (
    <motion.div
      id="ml-code-pipeline-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card border border-white/5 p-6 rounded-2xl text-left bg-black/40 space-y-6 w-full font-sans"
    >
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold tracking-wide text-indigo-400 uppercase flex items-center gap-2">
            <Terminal size={20} /> Production Code Pipeline
          </h3>
          <p className="text-xs text-slate-500 font-mono">
            {getSubTitleText()}
          </p>
        </div>

        {/* Tab groups */}
        <div className="flex flex-wrap gap-2">
          {/* Main sections */}
          <div className="flex bg-black/60 p-1 border border-white/5 rounded-xl space-x-1">
            <button
              type="button"
              id="tab-select-clean"
              onClick={() => setActiveTab("clean")}
              className={`px-3 py-1.5 text-[10px] font-mono font-bold tracking-widest rounded-lg transition-all uppercase cursor-pointer flex items-center gap-1.5 ${
                activeTab === "clean" ? "bg-white/10 text-white border border-white/10" : "text-slate-400 hover:text-white"
              }`}
            >
              <Database size={11} className={activeTab === "clean" ? "text-indigo-400" : ""} />
              <span>1. Data Cleaning</span>
            </button>
            <button
              type="button"
              id="tab-select-model"
              onClick={() => setActiveTab("model")}
              className={`px-3 py-1.5 text-[10px] font-mono font-bold tracking-widest rounded-lg transition-all uppercase cursor-pointer flex items-center gap-1.5 ${
                activeTab === "model" ? "bg-white/10 text-white border border-white/10" : "text-slate-400 hover:text-white"
              }`}
            >
              <Cpu size={11} className={activeTab === "model" ? "text-indigo-400" : ""} />
              <span>2. Model / NLP Training</span>
            </button>
            <button
              type="button"
              id="tab-select-neural"
              onClick={() => setActiveTab("neural")}
              className={`px-3 py-1.5 text-[10px] font-mono font-bold tracking-widest rounded-lg transition-all uppercase cursor-pointer flex items-center gap-1.5 ${
                activeTab === "neural" ? "bg-white/10 text-white border border-white/10" : "text-slate-400 hover:text-white"
              }`}
            >
              <Sparkles size={11} className={activeTab === "neural" ? "text-indigo-400" : ""} />
              <span>3. Neural Network</span>
            </button>
          </div>

          {/* Languages */}
          <div className="flex bg-black/60 p-1 border border-white/5 rounded-xl space-x-1">
            <button
              type="button"
              id="lang-tab-python"
              onClick={() => setActiveLang("python")}
              className={`px-3 py-1.5 text-[10px] font-sans font-bold tracking-widest rounded-lg transition-all uppercase cursor-pointer ${
                activeLang === "python"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              PyTorch / Scikit
            </button>
            <button
              type="button"
              id="lang-tab-python-tf"
              onClick={() => setActiveLang("python-tf")}
              className={`px-3 py-1.5 text-[10px] font-sans font-bold tracking-widest rounded-lg transition-all uppercase cursor-pointer ${
                activeLang === "python-tf"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              TensorFlow / Keras
            </button>
            <button
              type="button"
              id="lang-tab-js"
              onClick={() => setActiveLang("js")}
              className={`px-3 py-1.5 text-[10px] font-sans font-bold tracking-widest rounded-lg transition-all uppercase cursor-pointer ${
                activeLang === "js"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              TensorFlow.js
            </button>
          </div>
        </div>
      </div>

      {/* Editor Frame */}
      <div className="relative border border-white/5 rounded-xl bg-[#030303]/95 select-text overflow-hidden flex flex-col min-h-[420px]">
        {/* Terminal Header */}
        <div className="bg-white/5 border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
            <div className="w-px h-3 bg-white/5 mx-2" />
            <FileText size={12} className="text-indigo-400/60" />
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider ml-1">
              {getTabLabel()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="copy-code-btn"
              onClick={handleCopy}
              className="p-1.5 rounded bg-white/5 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/30 text-white/70 hover:text-white transition-colors flex items-center gap-1 text-[9px] font-mono uppercase cursor-pointer"
              title="Copy code to clipboard"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-indigo-400" />
                  <span className="text-indigo-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              id="download-code-btn"
              onClick={handleDownload}
              className="p-1.5 rounded bg-white/5 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/30 text-white/70 hover:text-white transition-colors flex items-center gap-1 text-[9px] font-mono uppercase cursor-pointer"
              title="Download executable script"
            >
              <Download size={12} />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Core Code Panel */}
        <pre className="p-5 font-mono text-[11px] leading-relaxed overflow-x-auto text-white/90 selection:bg-indigo-500/30 text-left max-h-[480px]">
          <code>{codeStr}</code>
        </pre>

        {/* Footer info bar */}
        <div className="bg-white/5 border-t border-white/5 px-4 py-2 flex items-center justify-between text-[8px] font-mono text-slate-500 uppercase mt-auto">
          <span className="flex items-center gap-1.5">
            <Terminal size={10} className="text-indigo-400" />
            COMPILER: CONVERGED IN 12ms
          </span>
          <span>UTF-8 • UNIX (LF)</span>
        </div>
      </div>
    </motion.div>
  );
};
