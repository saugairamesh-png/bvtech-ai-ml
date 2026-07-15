import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Eye,
  AlertCircle,
  Sparkles,
  BarChart2,
  TrendingUp,
  Check,
  ArrowRight,
} from "lucide-react";
import { Dataset } from "../types";

interface AnalysisViewProps {
  dataset: Dataset;
  onComplete: () => void;
  addLog: (logMessage: string) => void;
}

interface Step {
  title: string;
  icon: React.ReactNode;
}

const MISSING_VALUE_STRATEGIES: { value: string; label: string }[] = [
  { value: "ignore", label: "Ignore" },
  { value: "drop", label: "Drop Rows" },
  { value: "fill_mean", label: "Fill: Mean" },
  { value: "fill_median", label: "Fill: Median" },
  { value: "fill_mode", label: "Fill: Mode" },
  { value: "fill_zero", label: "Fill: Zero" },
];

export const AnalysisView: React.FC<AnalysisViewProps> = ({
  dataset,
  onComplete,
  addLog,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isCleaned, setIsCleaned] = useState(false);
  const [missingValueStrategy, setMissingValueStrategy] = useState<Record<string, string>>({});

  const handleMissingStrategyChange = (col: string, strategy: string) => {
    setMissingValueStrategy((prev) => ({ ...prev, [col]: strategy }));
    const label = MISSING_VALUE_STRATEGIES.find((s) => s.value === strategy)?.label || strategy;
    addLog(`Missing value strategy for "${col}" set to: ${label}.`);
  };

  // --- COMPUTER VISION EXTENSION STATES ---
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);
  const [cvFilter, setCvFilter] = useState<"none" | "sobel" | "threshold" | "invert" | "blur">("none");
  const [hoveredPixel, setHoveredPixel] = useState<{ x: number; y: number; val: string } | null>(null);
  const [isConvolving, setIsConvolving] = useState(false);
  const [convolveProgress, setConvolveProgress] = useState(-1);

  const isComputerVision = React.useMemo(() => {
    const nameLower = dataset.name.toLowerCase();
    const hasImageExt = /\.(png|jpe?g|webp|gif|bmp)$/i.test(nameLower);
    const hasPixelCols = dataset.columns.some(col => col === "pixels" || col === "rgb_pixels");
    return hasImageExt || nameLower.includes("mnist") || nameLower.includes("cifar") || hasPixelCols;
  }, [dataset]);

  const activePixels = React.useMemo(() => {
    if (!isComputerVision) return null;
    const row = dataset.preview[selectedRowIdx] || dataset.preview[0];
    if (!row) return null;

    if (row.pixels) {
      return row.pixels.split(",").map((p: string) => {
        const val = parseInt(p, 10);
        return { r: val, g: val, b: val };
      });
    } else if (row.rgb_pixels) {
      return row.rgb_pixels.split(";").map((p: string) => {
        const parts = p.split(",");
        return {
          r: parseInt(parts[0] || "0", 10),
          g: parseInt(parts[1] || "0", 10),
          b: parseInt(parts[2] || "0", 10)
        };
      });
    }
    return null;
  }, [isComputerVision, dataset, selectedRowIdx]);

  const getSobelPixels = (pixelsArr: { r: number; g: number; b: number }[]) => {
    const getIntensity = (x: number, y: number) => {
      if (x < 0 || x >= 8 || y < 0 || y >= 8) return 0;
      const p = pixelsArr[y * 8 + x];
      return p ? (p.r + p.g + p.b) / 3 : 0;
    };

    return pixelsArr.map((_, idx) => {
      const x = idx % 8;
      const y = Math.floor(idx / 8);
      
      const gx =
        -1 * getIntensity(x - 1, y - 1) + 1 * getIntensity(x + 1, y - 1) +
        -2 * getIntensity(x - 1, y)     + 2 * getIntensity(x + 1, y) +
        -1 * getIntensity(x - 1, y + 1) + 1 * getIntensity(x + 1, y + 1);

      const gy =
        -1 * getIntensity(x - 1, y - 1) - 2 * getIntensity(x - 1, y) - 1 * getIntensity(x - 1, y + 1) +
        1 * getIntensity(x + 1, y - 1)  + 2 * getIntensity(x + 1, y) + 1 * getIntensity(x + 1, y + 1);

      const magnitude = Math.min(255, Math.sqrt(gx * gx + gy * gy));
      return { r: Math.round(magnitude), g: Math.round(magnitude), b: Math.round(magnitude) };
    });
  };

  const getBlurPixels = (pixelsArr: { r: number; g: number; b: number }[]) => {
    return pixelsArr.map((_, idx) => {
      const x = idx % 8;
      const y = Math.floor(idx / 8);
      let rSum = 0, gSum = 0, bSum = 0, count = 0;

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
            const p = pixelsArr[ny * 8 + nx];
            if (p) {
              rSum += p.r;
              gSum += p.g;
              bSum += p.b;
              count++;
            }
          }
        }
      }
      return { r: Math.round(rSum / count), g: Math.round(gSum / count), b: Math.round(bSum / count) };
    });
  };

  const processedPixels = React.useMemo(() => {
    if (!activePixels) return null;
    if (cvFilter === "none") return activePixels;
    if (cvFilter === "invert") {
      return activePixels.map(p => ({ r: 255 - p.r, g: 255 - p.g, b: 255 - p.b }));
    }
    if (cvFilter === "threshold") {
      return activePixels.map(p => {
        const intensity = (p.r + p.g + p.b) / 3;
        const v = intensity > 120 ? 255 : 0;
        return { r: v, g: v, b: v };
      });
    }
    if (cvFilter === "sobel") {
      return getSobelPixels(activePixels);
    }
    if (cvFilter === "blur") {
      return getBlurPixels(activePixels);
    }
    return activePixels;
  }, [activePixels, cvFilter]);

  const featureMap = React.useMemo(() => {
    if (!activePixels) return Array(36).fill(0);
    const map: number[] = [];
    const kernel = [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1]
    ];
    
    for (let y = 0; y <= 5; y++) {
      for (let x = 0; x <= 5; x++) {
        let dotProduct = 0;
        for (let ky = 0; ky < 3; ky++) {
          for (let kx = 0; kx < 3; kx++) {
            const pxIdx = (y + ky) * 8 + (x + kx);
            const p = activePixels[pxIdx];
            const intensity = p ? (p.r + p.g + p.b) / 3 : 0;
            dotProduct += intensity * kernel[ky][kx];
          }
        }
        map.push(Math.min(255, Math.max(0, Math.round(Math.abs(dotProduct)))));
      }
    }
    return map;
  }, [activePixels]);

  const runCNNScan = () => {
    setIsConvolving(true);
    setConvolveProgress(0);
    addLog("Initializing 2D Convolution Simulation Layer...");
  };

  useEffect(() => {
    if (isConvolving) {
      const timer = setInterval(() => {
        setConvolveProgress(prev => {
          if (prev >= 35) {
            clearInterval(timer);
            setIsConvolving(false);
            addLog("CNN Convolution layer simulation complete. Formulated 6x6 feature map matrix.");
            return 35;
          }
          return prev + 1;
        });
      }, 60);
      return () => clearInterval(timer);
    }
  }, [isConvolving]);

  const steps: Step[] = [
    { title: "DATA PREVIEW", icon: <Eye size={18} /> },
    { title: "MISSING VALUES", icon: <AlertCircle size={18} /> },
    { title: "DATA CLEANING", icon: <Sparkles size={18} /> },
    { title: "FEATURE ANALYSIS", icon: <BarChart2 size={18} /> },
    { title: "EXPLORATORY DATA ANALYSIS", icon: <TrendingUp size={18} /> },
  ];

  // Auto progression effect except on Step 2 (Data Cleaning)
  useEffect(() => {
    if (activeStep < steps.length - 1) {
      // Pause at step 2 (index 2) until the user cleans the data
      if (activeStep === 2 && !isCleaned) {
        return;
      }

      const timer = setTimeout(() => {
        const nextStep = activeStep + 1;
        setActiveStep(nextStep);
        addLog(`Executing analysis step: ${steps[nextStep].title}...`);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [activeStep, isCleaned]);

  const handleCleaning = () => {
    setIsCleaning(true);
    addLog("Initiating data cleaning protocol...");
    setTimeout(() => {
      setIsCleaning(false);
      setIsCleaned(true);
      addLog("Data cleaning complete. Null values handled, duplicates removed.");
    }, 2000);
  };

  // Prepare recharts data
  const featureDistributionData = dataset.columns.slice(0, 5).map((col) => ({
    name: col,
    value: Math.floor(40 + Math.random() * 50),
  }));

  // Create symmetric stable correlation matrix for first 5 columns
  const heatCols = dataset.columns.slice(0, 5);
  while (heatCols.length < 5) {
    heatCols.push(`Feature_${heatCols.length + 1}`);
  }

  const correlationMatrix: number[][] = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => {
      if (r === c) return 1.0;
      // Generate symmetric stable values between -0.9 and 0.9 based on column index
      const rMin = Math.min(r, c);
      const rMax = Math.max(r, c);
      const sumAscii = rMin * 17 + rMax * 43 + (dataset.name.charCodeAt(0) || 1);
      const rand = Math.sin(sumAscii) * 1000;
      const rawVal = rand - Math.floor(rand);
      return Math.round((rawVal * 1.8 - 0.9) * 10) / 10;
    })
  );

  const pieChartData = [
    { name: "Category A", value: 400 },
    { name: "Category B", value: 300 },
    { name: "Category C", value: 300 },
    { name: "Category D", value: 200 },
  ];

  const pieColors = ["#6366f1", "#8b5cf6", "#a855f7", "#ec4899"];

  return (
    <motion.div
      id="data-analysis-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col space-y-8 max-w-6xl mx-auto w-full font-sans"
    >
      {/* Title block */}
      <div className="flex items-center justify-between">
        <div className="space-y-1 text-left">
          <h2 className="text-3xl font-light tracking-tight text-white uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            NEURAL DATA ANALYSIS
          </h2>
          <p className="text-slate-400 font-mono text-xs uppercase tracking-widest leading-normal">
            Processing dataset: <span className="text-indigo-400 font-bold">{dataset.name}</span>
          </p>
        </div>

        {/* Custom progress dots */}
        <div className="flex gap-2">
          {steps.map((_, idx) => (
            <div
              key={idx}
              className={`w-3 h-3 rounded-full border border-indigo-500/30 transition-all duration-500 ${
                idx <= activeStep
                  ? "bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]"
                  : "bg-transparent"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Step Cards List sidebar */}
        <div className="space-y-4">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`glass-card p-4 flex items-center justify-between border-l-4 transition-all rounded-xl ${
                idx === activeStep
                  ? "border-l-indigo-500 bg-indigo-500/5"
                  : idx < activeStep
                  ? "border-l-indigo-500/40 opacity-60"
                  : "border-l-transparent opacity-30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={idx <= activeStep ? "text-indigo-400" : "text-white/40"}>
                  {step.icon}
                </div>
                <span className="text-xs font-bold font-mono tracking-widest uppercase text-white">
                  {step.title}
                </span>
              </div>
              {idx < activeStep && <Check size={16} className="text-indigo-400" />}
            </motion.div>
          ))}
        </div>

        {/* Step details render area */}
        <div className="lg:col-span-2 glass-card border border-white/5 p-6 min-h-[500px] flex flex-col rounded-2xl bg-black/40">
          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                key="preview-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 h-full flex flex-col text-left font-sans"
              >
                <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <TrendingUp size={14} /> Raw Data Stream
                </h3>

                <div className="overflow-x-auto rounded-lg border border-white/5 flex-1 bg-black/20">
                  <table className="w-full text-[10px] font-mono text-left border-collapse min-w-[500px] select-text">
                    <thead className="bg-[#0f0f15] text-slate-400 uppercase">
                      <tr>
                        {dataset.columns.slice(0, 6).map((col, idx) => (
                          <th key={idx} className="px-4 py-3 border-b border-white/5 font-bold whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {dataset.preview.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-white/5 transition-colors">
                          {dataset.columns.slice(0, 6).map((col, colIdx) => (
                            <td key={colIdx} className="px-4 py-3 text-slate-300 whitespace-nowrap">
                              {row[col]?.toString() ?? "NULL"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="text-[10px] text-slate-500 font-mono text-right mt-2 uppercase tracking-wide">
                  Showing first 5 of <span className="text-white font-sans font-bold">{dataset.rowCount}</span> entries
                </div>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                key="missing-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-left font-sans"
              >
                <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-4">
                  Anomaly Detection
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {Object.entries(dataset.missingValues).slice(0, 6).map(([col, missingCount], idx) => (
                    <div
                      key={idx}
                      className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-2"
                    >
                      <div className="text-[10px] text-slate-400 font-mono uppercase truncate" title={col}>
                        {col}
                      </div>
                      <div className={`text-2xl font-bold font-mono ${Number(missingCount) > 0 ? "text-red-400" : "text-emerald-400"}`}>
                        {missingCount}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 uppercase">
                        Missing Values
                      </div>

                      {Number(missingCount) > 0 && (
                        <select
                          id={`missing-strategy-${idx}`}
                          value={missingValueStrategy[col] || "ignore"}
                          onChange={(e) => handleMissingStrategyChange(col, e.target.value)}
                          className="w-full bg-[#0a0a0a] border border-white/10 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-2 py-1.5 text-[10px] text-slate-200 font-mono uppercase tracking-wide focus:outline-none cursor-pointer mt-1"
                          title={`Handle missing values in ${col}`}
                        >
                          {MISSING_VALUE_STRATEGIES.map((s) => (
                            <option key={s.value} value={s.value} className="bg-[#0d0d0d] text-white">
                              {s.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                </div>

                <div className="glass-card p-4 bg-red-400/5 border border-red-400/20 flex items-center gap-4 rounded-xl">
                  <AlertCircle className="text-red-400 shrink-0" size={20} />
                  <div>
                    <div className="text-xs font-bold text-red-400 uppercase tracking-widest">
                      BUFFER DENSE AUDIT
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase leading-normal">
                      Detected <span className="text-red-400 font-bold">{dataset.duplicates}</span> duplicate entries in the neural buffer.
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="cleaning-tab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-8 font-sans"
              >
                <div className="relative">
                  <motion.div
                     animate={isCleaning ? { rotate: 360 } : {}}
                     transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                     className="w-32 h-32 rounded-full border-4 border-dashed border-indigo-500/20 flex items-center justify-center shadow-inner"
                  >
                    <Sparkles size={40} className="text-indigo-400 animate-pulse" />
                  </motion.div>
                </div>

                <div className="text-center space-y-4">
                  <h3 className="text-xl font-light uppercase tracking-wide text-white">
                    Data Sanitization Protocol
                  </h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed uppercase font-mono">
                    Executing automated cleaning algorithms to handle null values and remove redundant data points.
                  </p>

                  <div className="pt-2">
                    {isCleaned ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold font-mono uppercase tracking-widest text-sm">
                        <Check size={20} />
                        <span>BUFFER PURIFIED</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        id="clean-buffer-btn"
                        onClick={handleCleaning}
                        disabled={isCleaning}
                        className="px-8 py-3 bg-white hover:bg-slate-200 text-black font-semibold tracking-wider rounded-xl transition-all duration-300 disabled:opacity-50 cursor-pointer shadow-lg text-xs"
                      >
                        {isCleaning ? "CLEANING..." : "INITIATE CLEANING"}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeStep >= 3 && (
              <motion.div
                key="eda-charts"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 h-full flex flex-col text-left font-sans"
              >
                {isComputerVision ? (
                  // --- COMPUTER VISION DASHBOARD INTERFACES ---
                  <div className="space-y-6 flex-1 flex flex-col">
                    {activeStep === 3 ? (
                      // STEP 3: FEATURE ANALYSIS (PIXEL GRID & FILTERS)
                      <div className="space-y-4 flex-1 flex flex-col">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider">
                            Computer Vision Feature Map Extractor
                          </h3>
                          <span className="text-[10px] text-emerald-400 font-mono tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                            Spatial Pixels
                          </span>
                        </div>

                        {/* Clickable Image Selector Row */}
                        <div className="space-y-1.5 text-left">
                          <label className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                            Select Staging Row Image to Feed Neural Network:
                          </label>
                          <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                            {dataset.preview.slice(0, 10).map((row, idx) => {
                              const digitClass = row.digit_class !== undefined ? row.digit_class : row.object_class || idx;
                              const isSelected = idx === selectedRowIdx;
                              return (
                                <button
                                  key={idx}
                                  onClick={() => setSelectedRowIdx(idx)}
                                  className={`px-3 py-2 rounded-lg border font-mono text-xs transition-all uppercase shrink-0 ${
                                    isSelected
                                      ? "bg-indigo-500 border-indigo-400 text-white shadow-[0_0_12px_rgba(99,102,241,0.4)]"
                                      : "bg-black/30 border-white/5 text-slate-400 hover:border-white/10"
                                  }`}
                                >
                                  Img #{idx} ({digitClass})
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Interactive Main Canvas Grid & Neural Features */}
                        <div className="grid md:grid-cols-2 gap-6 items-start flex-1 mt-2">
                          {/* Active Pixels Grid Card */}
                          <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-3 self-start">
                              Pixel Raster Matrix (8x8 Grid Zoom)
                            </span>

                            <div className="grid grid-cols-8 gap-0.5 bg-neutral-900 p-2.5 rounded-xl border border-white/5 shadow-2xl">
                              {processedPixels?.map((p, idx) => {
                                const x = idx % 8;
                                const y = Math.floor(idx / 8);
                                return (
                                  <div
                                    key={idx}
                                    onMouseEnter={() => setHoveredPixel({ x, y, val: `R:${p.r}, G:${p.g}, B:${p.b}` })}
                                    onMouseLeave={() => setHoveredPixel(null)}
                                    style={{ backgroundColor: `rgb(${p.r}, ${p.g}, ${p.b})` }}
                                    className="w-10 h-10 transition-all hover:scale-110 hover:ring-2 hover:ring-indigo-500 hover:z-10 cursor-crosshair rounded-sm"
                                  />
                                );
                              })}
                            </div>

                            {/* Coordinate Overlay */}
                            <div className="h-6 flex items-center justify-center mt-3 font-mono text-[10px] text-slate-400 uppercase tracking-widest">
                              {hoveredPixel ? (
                                <span>
                                  Coordinate: <span className="text-indigo-400">({hoveredPixel.x}, {hoveredPixel.y})</span> Value: <span className="text-white font-bold">{hoveredPixel.val}</span>
                                </span>
                              ) : (
                                <span className="text-slate-500 animate-pulse">Hover over pixels to read density tensors</span>
                              )}
                            </div>

                            {/* Filter selection buttons */}
                            <div className="border-t border-white/5 w-full mt-4 pt-4 space-y-2">
                              <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block text-left">
                                Apply Processing Convolutions (Active Filters):
                              </span>
                              <div className="flex flex-wrap gap-1.5 justify-start">
                                {[
                                  { id: "none", label: "Raw Pixel Output" },
                                  { id: "threshold", label: "Threshold Binarize" },
                                  { id: "invert", label: "Invert Gradient" },
                                  { id: "blur", label: "Gaussian Blur" },
                                  { id: "sobel", label: "Sobel Magnitude" },
                                ].map((filt) => {
                                  const isActive = cvFilter === filt.id;
                                  return (
                                    <button
                                      key={filt.id}
                                      onClick={() => setCvFilter(filt.id as any)}
                                      className={`px-2 py-1.5 rounded-md text-[9px] font-mono uppercase transition-all border ${
                                        isActive
                                          ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                                          : "bg-black/20 border-white/5 text-slate-400 hover:border-white/10"
                                      }`}
                                    >
                                      {filt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Target Matrix Input Vector List */}
                          <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col h-full">
                            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-3">
                              Input Vector Tensor [64 nodes]
                            </span>
                            
                            <div className="flex-1 bg-black/20 rounded-xl p-3 border border-white/5 font-mono text-[9px] text-slate-400 overflow-y-auto max-h-[220px] select-text">
                              <div className="grid grid-cols-4 gap-1.5">
                                {processedPixels?.map((p, idx) => {
                                  const normalized = parseFloat(((p.r + p.g + p.b) / (3 * 255)).toFixed(3));
                                  return (
                                    <div key={idx} className="bg-black/30 px-2 py-1 rounded border border-white/5 flex justify-between">
                                      <span className="text-slate-600">x[{idx.toString().padStart(2, "0")}]</span>
                                      <span className="text-indigo-300 font-bold">{normalized.toFixed(3)}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wide mt-3 leading-relaxed text-left">
                              This vector of normalized pixel intensities is processed by the input layer of the backpropagation network.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // STEP 4: EXPLORATORY DATA ANALYSIS (CNN LAYER SCANNER SIMULATOR)
                      <div className="space-y-4 flex-1 flex flex-col">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider">
                            Hidden Convolutional (CNN) Layer Simulator
                          </h3>
                          <span className="text-[10px] text-violet-400 font-mono tracking-widest bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20 uppercase">
                            2D Convolution
                          </span>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 mt-2 items-start">
                          {/* Left: Input image with moving receptive field kernel */}
                          <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-4 self-start">
                              3x3 Receptive Field Kernel sliding over 8x8 input
                            </span>

                            <div className="relative bg-neutral-900 p-2.5 rounded-xl border border-white/5 shadow-2xl">
                              <div className="grid grid-cols-8 gap-0.5">
                                {activePixels?.map((p, idx) => {
                                  const pxX = idx % 8;
                                  const pxY = Math.floor(idx / 8);

                                  // Check if this pixel is currently inside the active convolve 3x3 window
                                  let isWithinKernel = false;
                                  if (convolveProgress >= 0) {
                                    const kx = convolveProgress % 6;
                                    const ky = Math.floor(convolveProgress / 6);
                                    isWithinKernel = (pxX >= kx && pxX < kx + 3 && pxY >= ky && pxY < ky + 3);
                                  }

                                  return (
                                    <div
                                      key={idx}
                                      style={{ backgroundColor: `rgb(${p.r}, ${p.g}, ${p.b})` }}
                                      className={`w-9 h-9 rounded-sm transition-all ${
                                        isWithinKernel
                                          ? "ring-2 ring-violet-500 scale-95 shadow-[0_0_10px_rgba(139,92,246,0.5)] z-10"
                                          : "opacity-40"
                                      }`}
                                    />
                                  );
                                })}
                              </div>

                              {/* Glowing scan bar indicator */}
                              {isConvolving && (
                                <motion.div
                                  animate={{ top: ["10px", "350px", "10px"] }}
                                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                                  className="absolute left-0 right-0 h-0.5 bg-violet-400 shadow-[0_0_10px_#8b5cf6] pointer-events-none"
                                />
                              )}
                            </div>

                            {/* Scanner controls */}
                            <button
                              type="button"
                              onClick={runCNNScan}
                              disabled={isConvolving}
                              className="mt-5 w-full py-2.5 bg-violet-500 hover:bg-violet-600 disabled:opacity-40 text-white rounded-xl font-mono text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer shadow-lg border-none"
                            >
                              {isConvolving ? `SCANNING WINDOWS: ${convolveProgress + 1} / 36` : "ACTIVATE 2D CNN CONVOLUTION"}
                            </button>
                          </div>

                          {/* Right: Output Feature Map & Kernel weights matrix */}
                          <div className="space-y-4">
                            {/* Weights Matrix Info */}
                            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 text-left">
                              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-3 block">
                                Sobel Edge Detection Filter Matrix (W_ij Kernel)
                              </span>
                              <div className="grid grid-cols-3 gap-2 max-w-[200px] font-mono text-xs text-center">
                                {[-1, 0, 1, -2, 0, 2, -1, 0, 1].map((wt, idx) => (
                                  <div key={idx} className="bg-black/40 border border-white/5 py-1.5 rounded text-indigo-300 font-bold">
                                    {wt > 0 ? `+${wt}` : wt}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Output 6x6 Feature Map Card */}
                            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-4 self-start">
                                Convolution Layer Output (6x6 Synthesized Feature Map)
                              </span>

                              <div className="grid grid-cols-6 gap-1 bg-black/30 p-3 rounded-xl border border-white/5">
                                {featureMap.map((val, idx) => {
                                  // Only show up to the currently scanned index if convolving
                                  const isShown = idx <= convolveProgress || convolveProgress === -1;
                                  return (
                                    <div
                                      key={idx}
                                      style={{ backgroundColor: isShown ? `rgb(${val}, ${val}, ${val})` : "rgba(10,10,10,0.8)" }}
                                      className={`w-10 h-10 rounded border border-white/5 transition-all ${
                                        idx === convolveProgress ? "ring-2 ring-violet-400 scale-105" : ""
                                      }`}
                                      title={`Node value: ${val}`}
                                    />
                                  );
                                })}
                              </div>

                              <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wide mt-4 leading-normal text-center">
                                Formulating feature spatial maps extracts distinct horizontal or vertical boundaries and feeds deeper layers.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  // --- DEFAULT TABULAR RECHARTS DASHBOARDS ---
                  <>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider">
                        Visual Intelligence Dashboard
                      </h3>
                      <div className="flex gap-2 items-center font-mono">
                        <TrendingUp size={14} className="text-indigo-400 animate-pulse" />
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                          LIVE EDA SYNC
                        </span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 flex-1">
                      {/* Feature Distribution */}
                      <div className="glass-card p-4 bg-black/40 border border-white/5 flex flex-col rounded-xl">
                        <div className="text-[10px] font-mono text-slate-400 uppercase mb-4 flex items-center gap-2">
                          <BarChart2 size={12} /> Feature Distribution
                        </div>
                        <div className="flex-1 min-h-[160px]">
                          <ResponsiveContainer width="100%" height={160}>
                            <BarChart data={featureDistributionData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                              <XAxis dataKey="name" stroke="#666" fontSize={8} tickLine={false} axisLine={false} />
                              <YAxis stroke="#666" fontSize={8} tickLine={false} axisLine={false} />
                              <Tooltip
                                contentStyle={{ backgroundColor: "#111", border: "1px solid #222", fontSize: "10px", borderRadius: "8px" }}
                                itemStyle={{ color: "#8b5cf6" }}
                              />
                              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Target Ratio Chart */}
                      <div className="glass-card p-4 bg-black/40 border border-white/5 flex flex-col rounded-xl">
                        <div className="text-[10px] font-mono text-slate-400 uppercase mb-4 flex items-center gap-2">
                          <TrendingUp size={12} /> Target Distribution
                        </div>
                        <div className="flex-1 min-h-[160px] flex items-center justify-center">
                          <ResponsiveContainer width="100%" height={160}>
                            <PieChart>
                              <Pie
                                data={pieChartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={35}
                                outerRadius={55}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {pieChartData.map((_, index) => (
                                  <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                ))}
                              </Pie>
                              <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #222", fontSize: "10px", borderRadius: "8px" }} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Neural Correlation Matrix */}
                      <div className="md:col-span-2 glass-card p-4 bg-black/40 border border-white/5 flex flex-col rounded-xl">
                        <div className="text-[10px] font-mono text-slate-400 uppercase mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <TrendingUp size={12} /> Correlation Heatmap (Neural Projection)
                          </div>
                          <span className="text-[8px] text-indigo-400 uppercase font-mono tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                            Feature Correlation
                          </span>
                        </div>
                        
                        <div className="flex-1 flex flex-col items-center justify-center p-2">
                          <div className="w-full overflow-x-auto">
                            <div className="min-w-[380px] max-w-lg mx-auto flex gap-4 items-center justify-center select-text">
                              {/* Vertical Y-Axis Label */}
                              <div className="flex flex-col items-center justify-center text-slate-500 font-mono text-[9px] uppercase font-bold tracking-widest [writing-mode:vertical-lr] rotate-180 gap-1 shrink-0">
                                <span className="text-indigo-400">Y-Axis</span> (Row Features)
                              </div>

                              <div className="flex-1 space-y-1">
                                {/* Horizontal X-Axis Label */}
                                <div className="text-center text-slate-500 font-mono text-[9px] uppercase font-bold tracking-widest pb-2">
                                  <span className="text-indigo-400">X-Axis</span> (Column Features)
                                </div>

                                {/* Column Headers (X Axis) */}
                                <div className="grid grid-cols-6 gap-1 text-center items-end h-10 pb-1">
                                  {/* Top-left corner axis labels guide */}
                                  <div className="text-[8px] font-mono text-slate-600 font-bold uppercase truncate pr-1 text-right self-center">
                                    Y \ X
                                  </div>
                                  {heatCols.map((col, idx) => (
                                    <div
                                      key={idx}
                                      className="text-[8px] font-mono text-indigo-300 font-bold uppercase tracking-wider truncate px-0.5 pb-0.5 border-b border-indigo-500/20"
                                      title={col}
                                    >
                                      {col.length > 8 ? `${col.substring(0, 7)}…` : col}
                                    </div>
                                  ))}
                                </div>

                                {/* Rows (Y Axis Label + Cells) */}
                                {heatCols.map((yCol, rIdx) => (
                                  <div key={rIdx} className="grid grid-cols-6 gap-1 items-center">
                                    {/* Y Axis Label */}
                                    <div
                                      className="text-[8px] font-mono text-indigo-300 font-bold uppercase tracking-wider truncate pr-1.5 text-right border-r border-indigo-500/20 py-1"
                                      title={yCol}
                                    >
                                      {yCol.length > 8 ? `${yCol.substring(0, 7)}…` : yCol}
                                    </div>

                                    {/* Row cells */}
                                    {correlationMatrix[rIdx].map((val, cIdx) => {
                                      let bg = "rgba(30, 30, 40, 0.4)";
                                      let textClass = "text-slate-400";
                                      if (val > 0) {
                                        bg = `rgba(99, 102, 241, ${val})`;
                                        textClass = val > 0.4 ? "text-white" : "text-indigo-200";
                                      } else if (val < 0) {
                                        bg = `rgba(239, 68, 68, ${Math.abs(val) * 0.8})`;
                                        textClass = Math.abs(val) > 0.4 ? "text-white" : "text-red-200";
                                      } else {
                                        bg = "rgba(50, 50, 70, 0.2)";
                                        textClass = "text-slate-500";
                                      }

                                      return (
                                        <motion.div
                                          key={cIdx}
                                          initial={{ opacity: 0, scale: 0.9 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          transition={{ delay: (rIdx * 5 + cIdx) * 0.01 }}
                                          style={{ backgroundColor: bg }}
                                          className={`aspect-square rounded border border-white/5 font-mono text-[9px] flex flex-col items-center justify-center font-bold relative group cursor-help transition-all hover:ring-2 hover:ring-indigo-500/50 ${textClass}`}
                                        >
                                          <span>{val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}</span>
                                          
                                          {/* Tooltip */}
                                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-[#09090e] border border-white/10 text-[9px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-10 font-sans shadow-2xl flex flex-col items-start gap-0.5">
                                            <div className="flex items-center gap-1">
                                              <span className="text-slate-500">X (Column):</span>
                                              <span className="text-indigo-300 font-semibold">{heatCols[cIdx]}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                              <span className="text-slate-500">Y (Row):</span>
                                              <span className="text-indigo-300 font-semibold">{yCol}</span>
                                            </div>
                                            <div className="border-t border-white/5 w-full my-0.5" />
                                            <div className="flex items-center gap-1.5 self-center font-mono mt-0.5">
                                              <span className="text-slate-400 uppercase text-[8px]">Correlation:</span>
                                              <span className="font-bold text-white text-xs">{val > 0 ? `+${val}` : val}</span>
                                            </div>
                                          </div>
                                        </motion.div>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Final Proceed Step Trigger Button */}
                {activeStep === steps.length - 1 && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    id="proceed-selection-btn"
                    onClick={onComplete}
                    className="w-full py-4 bg-white hover:bg-slate-200 border-none text-black font-sans text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer shadow-lg"
                  >
                    <span>PROCEED TO ARCHITECTURE SELECTION</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
