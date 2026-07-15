import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Terminal, Globe } from "lucide-react";

// Translations
import { WORLD_LANGUAGES, translate, getTranslatedText } from "./translations";

// Components
import { Background } from "./components/Background";
import { LandingView } from "./components/LandingView";
import { LoginView, AUTH_STORAGE_KEY } from "./components/LoginView";
import { UploadView } from "./components/UploadView";
import { AnalysisView } from "./components/AnalysisView";
import { CategoryView } from "./components/CategoryView";
import { ModelView } from "./components/ModelView";
import { ExecutionView } from "./components/ExecutionView";
import { ResultsView } from "./components/ResultsView";
import { LogsWidget } from "./components/LogsWidget";
import { AIWidget } from "./components/AIWidget";

// Types
import { Dataset, PerformanceMetrics } from "./types";

export default function App() {
  const [isAuthed, setIsAuthed] = useState<boolean>(
    () => sessionStorage.getItem(AUTH_STORAGE_KEY) === "true"
  );

  const [view, setView] = useState<
    "landing" | "upload" | "analysis" | "category-selection" | "model-selection" | "execution" | "results"
  >("landing");

  // Locale State for World Languages
  const [locale, setLocale] = useState<string>(
    () => localStorage.getItem("app_locale") || "en"
  );

  useEffect(() => {
    localStorage.setItem("app_locale", locale);
  }, [locale]);

  // Console metrics and logging state
  const [logs, setLogs] = useState<string[]>([
    translate("system_initialized", "en"),
    translate("environment_ready", "en"),
  ]);
  const [logsOpen, setLogsOpen] = useState(true);

  // Workflow states
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  // Core Selection state (up to 10 cores)
  const [cores, setCores] = useState<number>(() => {
    const saved = localStorage.getItem("system_cores");
    return saved ? parseInt(saved, 10) : 4;
  });

  // Branding Customization parameters
  const [systemAcronym, setSystemAcronym] = useState<string>(
    () => localStorage.getItem("system_acronym") || "B.V"
  );
  const [bannerTitle, setBannerTitle] = useState<string>(
    () => localStorage.getItem("banner_title") || "Model Training and Testing Using B.V System"
  );
  const [appName, setAppName] = useState<string>(
    () => localStorage.getItem("app_name") || "B.V AI Lab"
  );

  // Modal forms
  const [isBrandingOpen, setIsBrandingOpen] = useState(false);
  const [tempAcronym, setTempAcronym] = useState(systemAcronym);
  const [tempBannerTitle, setTempBannerTitle] = useState(bannerTitle);
  const [tempAppName, setTempAppName] = useState(appName);

  // Push messages to console
  const addLog = (logMessage: string) => {
    setLogs((prev) => [...prev, logMessage]);
  };

  // Synchronize headers tab
  useEffect(() => {
    document.title = appName;
  }, [appName]);

  // Handle branding edit triggers
  const handleOpenBranding = () => {
    setTempAcronym(systemAcronym);
    setTempBannerTitle(bannerTitle);
    setTempAppName(appName);
    setIsBrandingOpen(true);
  };

  const handleApplyBranding = () => {
    const freshAcronym = tempAcronym.trim() || "B.V";
    const freshBannerTitle = tempBannerTitle.trim() || "Model Training and Testing Using B.V System";
    const freshAppName = tempAppName.trim() || "B.V AI Lab";

    setSystemAcronym(freshAcronym);
    setBannerTitle(freshBannerTitle);
    setAppName(freshAppName);

    localStorage.setItem("system_acronym", freshAcronym);
    localStorage.setItem("banner_title", freshBannerTitle);
    localStorage.setItem("app_name", freshAppName);

    setIsBrandingOpen(false);

    addLog(
      `System rebranding complete. Logo acronym set to "${freshAcronym}". Workspace title set to "${freshAppName}".`
    );
  };

  const handleResetBrandingDefaults = () => {
    setTempAcronym("B.V");
    setTempBannerTitle("Model Training and Testing Using B.V System");
    setTempAppName("B.V AI Lab");
  };

  // Navigation handlers
  const handleStartWorkflow = () => {
    addLog("Transitioning to dataset upload phase...");
    setView("upload");
  };

  const handleDatasetUploaded = (incomingDataset: Dataset) => {
    setDataset(incomingDataset);
    addLog(`Dataset "${incomingDataset.name}" uploaded successfully.`);
    addLog(`Analyzing dataset structure with ${incomingDataset.rowCount} rows & ${incomingDataset.columns.length} columns...`);
    setView("analysis");
  };

  const handleAnalysisCompleted = () => {
    addLog("Data analysis complete. Ready for model category selection.");
    setView("category-selection");
  };

  const handleCategorySelected = (selectedCategory: string) => {
    setCategory(selectedCategory);
    addLog(`Category "${selectedCategory.toUpperCase()}" selected. Fetching available models catalog...`);
    setView("model-selection");
  };

  const handleModelSelected = (modelName: string) => {
    setSelectedModel(modelName);
    addLog(`Model "${modelName}" selected. Initializing training sequence...`);
    setView("execution");
  };

  const handleExecutionCompleted = (performanceMetrics: PerformanceMetrics) => {
    setMetrics(performanceMetrics);
    addLog("Neural training sequence successfully completed. Compiling matrix scores...");
    setView("results");
  };

  const handleRetrainWithModel = (newModel: string) => {
    setSelectedModel(newModel);
    setMetrics(null);
    addLog(`Swapping system model to best alternative "${newModel}"...`);
    addLog(`Re-evaluating model metrics for dataset "${dataset?.name}"...`);
    setView("execution");
  };

  const handleResetWorkflow = () => {
    setDataset(null);
    setCategory(null);
    setSelectedModel(null);
    setMetrics(null);
    addLog("System reset to raw state. Workspace is ready.");
    setView("landing");
  };

  if (!isAuthed) {
    return <LoginView appName={appName} onSuccess={() => setIsAuthed(true)} />;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0a0a] text-slate-200 selection:bg-indigo-500/30 selection:text-white">
      {/* Elegant Dark Background Layout */}
      <Background />

      {/* Header bar branding details */}
      <header className="relative z-20 border-b border-white/5 bg-[#0d0d0d] px-12 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleOpenBranding}>
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-purple-500 rounded-lg flex items-center justify-center shadow-lg">
              <span className="font-sans text-xs font-bold text-white uppercase tracking-wider">
                {systemAcronym ? systemAcronym.slice(0, 4) : "ML"}
              </span>
            </div>
            <span className="font-sans text-sm uppercase tracking-wider text-white font-semibold hover:text-indigo-400 transition-colors">
              {appName}
            </span>
          </div>
          {/* Universal Language Engine Select */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-[#141414] border border-white/5 rounded-xl px-3 py-1.5 focus-within:border-indigo-500/40 transition-all">
              <Globe size={14} className="text-indigo-400 shrink-0" />
              <select
                id="world-language-select"
                value={locale}
                onChange={(e) => {
                  const selectedLang = e.target.value;
                  setLocale(selectedLang);
                  const foundName = WORLD_LANGUAGES.find((l) => l.code === selectedLang)?.name || selectedLang;
                  addLog(`System language switched to: ${foundName}`);
                }}
                className="bg-transparent border-none text-[10px] text-slate-300 font-mono uppercase tracking-wider focus:outline-none cursor-pointer pr-1"
                title="Select language"
              >
                {WORLD_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-[#0d0d0d] text-white">
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 uppercase tracking-widest hidden sm:flex">
              <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)] animate-pulse" />
              <span>{getTranslatedText("V1.4.2 Active Engine", locale)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Main Content Viewport container */}
      <main className="relative z-10 container mx-auto px-12 py-12 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center">
        <AnimatePresence mode="wait">
          {view === "landing" && (
            <LandingView
              key="landing"
              onStart={handleStartWorkflow}
              systemAcronym={systemAcronym}
              bannerTitle={bannerTitle}
              onOpenBranding={handleOpenBranding}
              locale={locale}
            />
          )}

          {view === "upload" && (
            <UploadView
              key="upload"
              onUpload={handleDatasetUploaded}
              onBack={() => setView("landing")}
              locale={locale}
            />
          )}

          {view === "analysis" && dataset && (
            <AnalysisView
              key="analysis"
              dataset={dataset}
              onComplete={handleAnalysisCompleted}
              addLog={addLog}
            />
          )}

          {view === "category-selection" && (
            <CategoryView
              key="category"
              onSelect={handleCategorySelected}
              onBack={() => setView("analysis")}
              locale={locale}
            />
          )}

          {view === "model-selection" && category && (
            <ModelView
              key="model"
              category={category}
              cores={cores}
              setCores={setCores}
              onSelect={handleModelSelected}
              onBack={() => setView("category-selection")}
            />
          )}

          {view === "execution" && selectedModel && dataset && (
            <ExecutionView
              key="execution"
              model={selectedModel}
              dataset={dataset}
              cores={cores}
              onComplete={handleExecutionCompleted}
              addLog={addLog}
            />
          )}

          {view === "results" && metrics && selectedModel && dataset && (
            <ResultsView
              key="results"
              metrics={metrics}
              model={selectedModel}
              dataset={dataset}
              category={category || "supervised"}
              onReset={handleResetWorkflow}
              onRetrainWithModel={handleRetrainWithModel}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Real-time system console drawer */}
      <LogsWidget logs={logs} isOpen={logsOpen} onClose={() => setLogsOpen(false)} />

      {/* Button to reopen logs output tab if hidden */}
      {!logsOpen && (
        <button
          type="button"
          id="reopen-logs-btn"
          onClick={() => setLogsOpen(true)}
          className="fixed bottom-4 right-4 bg-[#141414] p-4 rounded-full border border-white/5 hover:border-indigo-500/40 text-slate-400 hover:text-white transition-all z-50 cursor-pointer shadow-lg"
          aria-label="Open logs panel"
        >
          <Terminal size={20} className="text-indigo-400 animate-pulse" />
        </button>
      )}

      {/* Smart sandboxed chat assistant helper overlay */}
      <AIWidget />

      {/* Cybernetic system branding editor modal popup */}
      <AnimatePresence>
        {isBrandingOpen && (
          <motion.div
            id="branding-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 selection:bg-indigo-500/35 selection:text-white"
          >
            <motion.div
              id="branding-modal-card"
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="glass-card border border-white/5 p-6 rounded-2xl w-full max-w-md bg-[#141414] space-y-6 relative overflow-hidden text-left shadow-2xl"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
              
              <div className="space-y-1">
                <h3 className="text-md font-bold text-white uppercase font-sans tracking-wide flex items-center gap-2">
                  Rebrand AI Lab System
                </h3>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                  Configure System Labels & Identity
                </p>
              </div>

              {/* Branding inputs fields */}
              <div className="space-y-4 font-sans text-xs">
                <div className="space-y-1.5">
                  <label htmlFor="input-brand-appname" className="text-slate-400 uppercase text-[10px] tracking-wider block font-mono">
                    Full Workspace App Name:
                  </label>
                  <input
                    type="text"
                    id="input-brand-appname"
                    value={tempAppName}
                    onChange={(e) => setTempAppName(e.target.value)}
                    placeholder="e.g. Dynamic AI Lab Suite"
                    className="w-full bg-[#0a0a0a] border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-white/25"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="input-brand-acronym" className="text-slate-400 uppercase text-[10px] tracking-wider block font-mono">
                    Core Acronym Logo Word (3-4 characters):
                  </label>
                  <input
                    type="text"
                    id="input-brand-acronym"
                    value={tempAcronym}
                    onChange={(e) => setTempAcronym(e.target.value)}
                    placeholder="e.g. SMS, NEXUS, CORE"
                    className="w-full bg-[#0a0a0a] border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-white/25"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="input-brand-bannertitle" className="text-slate-400 uppercase text-[10px] tracking-wider block font-mono">
                    Landing Page Headline Title:
                  </label>
                  <textarea
                    id="input-brand-bannertitle"
                    value={tempBannerTitle}
                    onChange={(e) => setTempBannerTitle(e.target.value)}
                    placeholder="e.g. Model Training and Testing System"
                    rows={3}
                    className="w-full bg-[#0a0a0a] border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-white/25 resize-none"
                  />
                </div>
              </div>

              {/* Form trigger buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  id="reset-brand-defaults-btn"
                  onClick={handleResetBrandingDefaults}
                  className="flex-1 py-2 rounded-xl border border-white/5 hover:border-white/10 text-slate-400 hover:text-white hover:bg-white/5 font-sans text-[10px] font-bold uppercase transition-all cursor-pointer bg-transparent"
                >
                  Use Defaults
                </button>
                <button
                  type="button"
                  id="save-brand-changes-btn"
                  onClick={handleApplyBranding}
                  className="flex-1 py-2 rounded-xl bg-white text-black hover:bg-slate-100 font-sans text-[10px] font-bold uppercase transition-all cursor-pointer border-none font-bold shadow-md"
                >
                  Apply Identity
                </button>
              </div>

              <button
                type="button"
                id="branding-modal-close"
                onClick={() => setIsBrandingOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white text-xs font-mono uppercase cursor-pointer bg-transparent border-none p-1"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
