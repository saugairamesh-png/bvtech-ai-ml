import React from "react";
import { motion } from "motion/react";
import {
  Award,
  Database,
  Cpu,
  Zap,
  Download,
  RotateCcw,
  Layers,
  Sparkles,
  TrendingUp,
  Star,
  ArrowRight,
  Shuffle,
  ShieldCheck,
  Sliders,
  Plus,
  Play,
  CheckCircle2,
  Activity,
  Eye,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Legend,
  Cell,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Dataset, PerformanceMetrics } from "../types";
import { CodePreview } from "./CodePreview";
import { BusinessAgent } from "./BusinessAgent";

interface ResultsViewProps {
  metrics: PerformanceMetrics;
  model: string;
  dataset: Dataset;
  category?: string;
  onReset: () => void;
  onRetrainWithModel?: (modelName: string) => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  metrics,
  model,
  dataset,
  category,
  onReset,
  onRetrainWithModel,
}) => {
  const isClassification = dataset.type === "classification";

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

  const activeCategoryKey = category || "supervised";
  const allAlgorithmsOfCategory = modelRegistry[activeCategoryKey] || modelRegistry["supervised"];

  const [activePlot, setActivePlot] = React.useState<"performance" | "scatter" | "features" | "residuals">("performance");
  const [activeMainTab, setActiveMainTab] = React.useState<"analytics" | "strategy">("analytics");
  const featureCols = React.useMemo(() => dataset.columns.slice(0, -1), [dataset.columns]);
  const targetCol = React.useMemo(() => dataset.columns[dataset.columns.length - 1] || "target", [dataset.columns]);

  // Pre-fill input form state based on first preview row
  const [customInputs, setCustomInputs] = React.useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    const cols = dataset.columns.slice(0, -1);
    if (dataset.preview && dataset.preview.length > 0) {
      cols.forEach((col) => {
        initial[col] = String(dataset.preview[0][col] ?? "0");
      });
    } else {
      cols.forEach((col) => {
        initial[col] = "0";
      });
    }
    return initial;
  });

  const [decisionThreshold, setDecisionThreshold] = React.useState<number>(0.5);
  const [selectedXFeature, setSelectedXFeature] = React.useState<string>(() => {
    return dataset.columns[0] || "";
  });
  const [selectedYFeature, setSelectedYFeature] = React.useState<string>(() => {
    return dataset.columns[1] || dataset.columns[0] || "";
  });
  const [predictionResult, setPredictionResult] = React.useState<string | number | null>(null);
  const [predictionsList, setPredictionsList] = React.useState<any[]>([]);
  const [predictionLog, setPredictionLog] = React.useState<string[]>([
    "System predictor initialized. Enter values on the sidebar to predict new cases."
  ]);

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Perform simple simulation model evaluation
    let sum = 0;
    featureCols.forEach((col, idx) => {
      const val = parseFloat(customInputs[col]) || 0;
      // deterministic weights based on column index
      const weight = Math.sin(idx + 1) * 0.5 + 0.5;
      sum += val * weight;
    });

    let pred: string | number;
    if (isClassification) {
      // simulate logistic sigmoid probability
      const prob = 1 / (1 + Math.exp(-sum + 2)); 
      // check unique targets in preview to pick class
      const uniqueTargets = Array.from(new Set((dataset.preview || []).map(r => r[targetCol]))).filter(Boolean);
      const class0 = uniqueTargets[0] || "Negative";
      const class1 = uniqueTargets[1] || "Positive";
      const actualClass = prob >= decisionThreshold ? class1 : class0;
      pred = String(actualClass);
      setPredictionResult(pred);
      setPredictionLog(prev => [
        `[${new Date().toLocaleTimeString()}] Input evaluated: Probability: ${(prob * 100).toFixed(1)}%. Class: ${actualClass} (Threshold: ${decisionThreshold}).`,
        ...prev
      ]);
    } else {
      // Regression: scale target column bounds or simple linear transformation
      const targetVals = (dataset.preview || []).map(r => parseFloat(r[targetCol])).filter(v => !isNaN(v));
      const minVal = targetVals.length > 0 ? Math.min(...targetVals) : 10;
      const maxVal = targetVals.length > 0 ? Math.max(...targetVals) : 100;
      const range = maxVal - minVal;
      // Sigmoid scale into range
      const scale = 1 / (1 + Math.exp(-sum * 0.1 + 1));
      pred = parseFloat((minVal + scale * range).toFixed(2));
      setPredictionResult(pred);
      setPredictionLog(prev => [
        `[${new Date().toLocaleTimeString()}] Input evaluated: Regressed outcome: ${pred}.`,
        ...prev
      ]);
    }

    // Add prediction to our custom predictions list for scatter plot rendering
    const newPoint = {
      ...customInputs,
      [targetCol]: pred,
      isCustom: true,
      label: "Custom Input",
    };
    setPredictionsList(prev => [...prev, newPoint]);
  };

  // Generate 25 synthetic rows from distribution of preview rows to populate rich plots
  const scatterData = React.useMemo(() => {
    const basePoints: any[] = [];
    if (dataset.preview && dataset.preview.length > 0) {
      for (let i = 0; i < 25; i++) {
        const originalRow = dataset.preview[i % dataset.preview.length];
        const noisyRow: any = { id: i, isCustom: false };
        dataset.columns.forEach(col => {
          const val = originalRow[col];
          if (typeof val === "number") {
            const noiseRange = val * 0.15 || 1.0;
            noisyRow[col] = parseFloat((val + (Math.random() - 0.5) * noiseRange).toFixed(2));
          } else {
            noisyRow[col] = val;
          }
        });
        basePoints.push(noisyRow);
      }
    }
    return [...basePoints, ...predictionsList];
  }, [dataset, predictionsList]);

  // Dynamic loss curve data for regression models (learning convergence curves)
  const lossData = React.useMemo(() => {
    return Array.from({ length: 40 }).map((_, idx) => {
      const epoch = idx + 1;
      const trainLoss = 4.2 * Math.exp(-epoch / 8) + 0.15 + Math.random() * 0.05;
      const valLoss = 4.5 * Math.exp(-epoch / 9) + 0.22 + Math.random() * 0.04;
      return { epoch, trainLoss, valLoss };
    });
  }, []);

  // Feature Importance data
  const featureImportanceData = React.useMemo(() => {
    return featureCols.map((col, idx) => {
      const importance = Math.round((Math.abs(Math.sin(idx + 2)) / featureCols.length) * 160) + 10;
      return { name: col, importance };
    }).sort((a, b) => b.importance - a.importance);
  }, [featureCols]);

  // Residual histogram data
  const residualData = React.useMemo(() => {
    return [
      { range: "-3.0σ", count: 1 },
      { range: "-2.0σ", count: 3 },
      { range: "-1.0σ", count: 12 },
      { range: "0.0σ (Target)", count: 28 },
      { range: "+1.0σ", count: 14 },
      { range: "+2.0σ", count: 4 },
      { range: "+3.0σ", count: 1 },
    ];
  }, []);

  // Dynamic alternative algorithm recommendations based on task type
  let recommendationTitle = "";
  let recommendationExplanation = "";
  let alternativeAlgos: {
    name: string;
    suitability: number;
    latency: string;
    complexity: string;
    interpretability: string;
    advantage: string;
  }[] = [];

  if (isClassification) {
    if (dataset.rowCount > 10000) {
      recommendationTitle = "XGBoost Optimizer";
      recommendationExplanation = `With ${dataset.rowCount.toLocaleString()} sample records, your dataset benefits heavily from extreme gradient boosting trees. XGBoost builds sequential trees that minimize residual loss vectors efficiently, capturing complex multi-dimensional non-linear features while avoiding high bias.`;
    } else {
      recommendationTitle = "Random Forest Classifier";
      recommendationExplanation = `For a medium/small tabular dataset of ${dataset.rowCount.toLocaleString()} samples, Random Forest is the optimal recommendation. Its ensemble bootstrap aggregation (bagging) approach reduces variance dramatically, requires minimal hyperparameter tuning, and is resistant to overfitting.`;
    }

    alternativeAlgos = [
      {
        name: "Random Forest Classifier",
        suitability: dataset.rowCount <= 10000 ? 98 : 91,
        latency: "Medium (45ms)",
        complexity: "Medium",
        interpretability: "High",
        advantage: "Ensemble bagging prevents overfit on tabular nodes."
      },
      {
        name: "XGBoost Optimizer",
        suitability: dataset.rowCount > 10000 ? 99 : 93,
        latency: "High (125ms)",
        complexity: "High",
        interpretability: "Low",
        advantage: "Sequential gradient boosting minimizes error convergence."
      },
      {
        name: "SVM (Support Vector Machine)",
        suitability: dataset.columns.length > 15 ? 92 : 84,
        latency: "High (160ms)",
        complexity: "High",
        interpretability: "Low",
        advantage: "Maximizes margin margins in high-dimensional vectors."
      },
      {
        name: "Logistic Regression",
        suitability: 76,
        latency: "Low (8ms)",
        complexity: "Low",
        interpretability: "Excellent",
        advantage: "Super fast, highly transparent linear classifier baseline."
      }
    ];
  } else {
    // Regression
    if (dataset.rowCount > 10000) {
      recommendationTitle = "Gradient Boosting Regressor";
      recommendationExplanation = `With ${dataset.rowCount.toLocaleString()} sample records, Gradient Boosting Regressor is optimal. It builds shallow regression trees sequentially to fit negative gradients, achieving superior R² values for multi-feature numerical outputs.`;
    } else {
      recommendationTitle = "Random Forest Regressor";
      recommendationExplanation = `With ${dataset.rowCount.toLocaleString()} samples, Random Forest Regressor is the best choice. It averages predictions of numerous independent decision trees, smoothing outliers, and providing extremely robust regression lines.`;
    }

    alternativeAlgos = [
      {
        name: "Gradient Boosting Regressor",
        suitability: dataset.rowCount > 10000 ? 98 : 90,
        latency: "Medium (80ms)",
        complexity: "High",
        interpretability: "Low",
        advantage: "Excellent for capturing non-linear interactions sequentially."
      },
      {
        name: "Random Forest Regressor",
        suitability: dataset.rowCount <= 10000 ? 97 : 92,
        latency: "Medium (48ms)",
        complexity: "Medium",
        interpretability: "High",
        advantage: "Averages multiple tree outputs to resist outlier noise."
      },
      {
        name: "Linear Regression",
        suitability: 72,
        latency: "Low (4ms)",
        complexity: "Low",
        interpretability: "Excellent",
        advantage: "Ultra low latency baseline, ideal for simple relationships."
      },
      {
        name: "Decision Tree Regressor",
        suitability: 84,
        latency: "Low (12ms)",
        complexity: "Low",
        interpretability: "Excellent",
        advantage: "Creates explicit human-readable tree structures."
      }
    ];
  }

  // Sort alternative algorithms with highest suitability first
  alternativeAlgos.sort((a, b) => b.suitability - a.suitability);

  const downloadPdfReport = () => {
    const doc = new jsPDF();

    // Set background banner
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, 210, 40, "F");

    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("B.V AI LAB REPORT", 105, 22, { align: "center" });

    // Header sub
    doc.setTextColor(220, 220, 220);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 32, { align: "center" });

    // Dataset Summary heading
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text("DATASET SUMMARY", 20, 55);

    autoTable(doc, {
      startY: 60,
      head: [["Property", "Value"]],
      body: [
        ["Dataset Name", dataset.name],
        ["Rows Count", dataset.rowCount.toString()],
        ["Features Count", dataset.columns.length.toString()],
        ["Model Used", model],
        ["Task Type", dataset.type.toUpperCase()],
      ],
      theme: "grid",
      headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255] },
    });

    const finalY = (doc as any).lastAutoTable?.finalY ?? 110;

    // Metrics heading
    doc.setFontSize(14);
    doc.text("PERFORMANCE METRICS", 20, finalY + 15);

    const metricsBody = isClassification
      ? [
          ["Accuracy", `${((metrics.accuracy ?? 0) * 100).toFixed(2)}%`],
          ["Precision", `${((metrics.precision ?? 0) * 100).toFixed(2)}%`],
          ["Recall", `${((metrics.recall ?? 0) * 100).toFixed(2)}%`],
          ["F1 Score", `${((metrics.f1 ?? 0) * 100).toFixed(2)}%`],
          ["AUC Score", (metrics.auc ?? 0).toFixed(4)],
          ["Log Loss", (metrics.logLoss ?? 0).toFixed(4)],
        ]
      : [
          ["R2 Score", (metrics.r2 ?? 0).toFixed(4)],
          ["Mean Absolute Error (MAE)", (metrics.mae ?? 0).toFixed(4)],
          ["Root Mean Squared Error (RMSE)", (metrics.rmse ?? 0).toFixed(4)],
          ["Mean Squared Error (MSE)", (metrics.mse ?? 0).toFixed(4)],
        ];

    autoTable(doc, {
      startY: finalY + 20,
      head: [["Metric", "Value"]],
      body: metricsBody,
      theme: "striped",
      headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255] },
    });

    // Signature stamp
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      "B.V AI LAB SYSTEM - NEURAL SYNTHESIS ENGINE Report Generated Powered by MachineLearn Hub",
      105,
      285,
      { align: "center" }
    );

    doc.save(`B.V_AI_Report_${dataset.name}.pdf`);
  };

  const renderMetricCard = (
    label: string,
    value: string,
    desc: string,
    icon: React.ReactNode
  ) => (
    <div className="glass-card border border-indigo-500/20 bg-black/40 p-6 flex flex-col gap-2 relative overflow-hidden group rounded-2xl text-left font-sans">
      <div className="absolute top-0 right-0 p-4 text-indigo-400/20 group-hover:text-indigo-400/40 transition-colors">
        {icon}
      </div>
      <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
        {label}
      </div>
      <div className="text-4xl font-light font-sans text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.4)]">
        {value}
      </div>
      {desc && (
        <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wide">
          {desc}
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      id="synthesis-complete-results"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex flex-col max-w-6xl mx-auto w-full space-y-8 text-left"
    >
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 font-sans">
        <div className="space-y-2 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.25)] shrink-0">
              <Award size={24} />
            </div>
            <h2 className="text-4xl font-light tracking-tight text-white uppercase font-sans">
              Synthesis Complete
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-mono text-xs uppercase tracking-widest">
              Model performance report for
            </span>
            <div className="relative inline-flex items-center">
              <select
                id="algorithm-selector-dropdown"
                value={model}
                onChange={(e) => onRetrainWithModel?.(e.target.value)}
                className="bg-[#0b0b0f] border border-indigo-500/30 text-indigo-400 font-mono text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-xl outline-none cursor-pointer hover:border-indigo-500 hover:text-white transition-all shadow-[0_0_15px_rgba(99,102,241,0.15)] pr-8 appearance-none"
              >
                {allAlgorithmsOfCategory.map((algo) => (
                  <option key={algo} value={algo} className="bg-[#0a0a0d] text-slate-300 font-mono text-xs uppercase">
                    {algo}
                  </option>
                ))}
                {!allAlgorithmsOfCategory.includes(model) && (
                  <option value={model} className="bg-[#0a0a0d] text-slate-300 font-mono text-xs uppercase">
                    {model}
                  </option>
                )}
              </select>
              {/* Elegant Shuffle icon representing swapping models */}
              <div className="pointer-events-none absolute right-3 flex items-center text-indigo-400">
                <Shuffle size={10} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            id="download-pdf-report-btn"
            onClick={downloadPdfReport}
            className="px-6 py-3 bg-[#0a0a0f] border border-white/5 rounded-xl hover:bg-indigo-500/10 hover:border-indigo-500/30 hover:text-white text-slate-300 transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider font-sans cursor-pointer"
          >
            <Download size={16} /> Download Report
          </button>
          <button
            type="button"
            id="new-training-synthesis-btn"
            onClick={onReset}
            className="px-6 py-3 bg-white hover:bg-slate-200 border-none text-black rounded-xl duration-300 transition-all flex items-center gap-2 text-xs font-semibold uppercase tracking-wider font-sans cursor-pointer shadow-lg"
          >
            <RotateCcw size={16} /> New Training
          </button>
        </div>
      </div>

      {/* Executive Sub-View Segment Selector */}
      <div className="flex bg-[#0d0d12]/60 border border-white/5 p-1 rounded-xl w-fit self-start font-sans">
        <button
          type="button"
          onClick={() => setActiveMainTab("analytics")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
            activeMainTab === "analytics"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Activity size={14} />
          <span>Predictive Analytics & Model Specs</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMainTab("strategy")}
          className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-2 relative ${
            activeMainTab === "strategy"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Sparkles size={14} className={activeMainTab === "strategy" ? "animate-pulse" : ""} />
          <span>AI Business Strategist Agent</span>
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
        </button>
      </div>

      {activeMainTab === "analytics" ? (
        <>
          {/* Primary Indicators Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isClassification
          ? (
            <>
              {renderMetricCard("Accuracy", `${((metrics.accuracy ?? 0) * 100).toFixed(1)}%`, "Global Precision Sync", <Award size={36} />)}
              {renderMetricCard("F1 Score", (metrics.f1 ?? 0).toFixed(3), "Harmonic Balance", <Database size={36} />)}
              {renderMetricCard("AUC Score", (metrics.auc ?? 0).toFixed(3), "Area Under Curve", <Cpu size={36} />)}
              {renderMetricCard("Log Loss", (metrics.logLoss ?? 0).toFixed(3), "Entropy Deviation", <Zap size={36} />)}
            </>
          )
          : (
            <>
              {renderMetricCard("R² Score", (metrics.r2 ?? 0).toFixed(3), "Variance Explained", <Award size={36} />)}
              {renderMetricCard("MAE", (metrics.mae ?? 0).toFixed(3), "Mean Absolute Error", <Database size={36} />)}
              {renderMetricCard("RMSE", (metrics.rmse ?? 0).toFixed(3), "Root Mean Squared", <Cpu size={36} />)}
              {renderMetricCard("MSE", (metrics.mse ?? 0).toFixed(3), "Mean Squared Error", <Zap size={36} />)}
            </>
          )}
      </div>

      {/* Advanced Visual Analytics & Testing Center */}
      <div className="grid lg:grid-cols-3 gap-6 font-sans">
        
        {/* Left Panel: Dynamic Plot Visualizer (col-span-2) */}
        <div className="lg:col-span-2 glass-card border border-white/5 p-6 space-y-6 rounded-2xl bg-black/40 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                  <Activity size={16} className="text-indigo-400 animate-pulse" /> Advanced Visual Analytics
                </h3>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  Interactive multi-plot spectrum for {dataset.name}
                </p>
              </div>

              {/* Segmented Plot Switcher */}
              <div className="flex bg-[#0d0d0d]/90 border border-white/5 p-1 rounded-xl">
                {[
                  { id: "performance", label: "Performance" },
                  { id: "scatter", label: "Scatter Plot" },
                  { id: "features", label: "Feature Importances" },
                  { id: "residuals", label: "Residuals" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivePlot(tab.id as any)}
                    className={`px-3 py-1.5 text-[9px] font-mono font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                      activePlot === tab.id
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Plot Workspace area */}
            <div className="h-80 w-full relative bg-[#06060a]/50 rounded-xl border border-white/5 p-4 flex flex-col justify-center">
              <ResponsiveContainer width="100%" height="100%">
                {activePlot === "performance" ? (
                  isClassification ? (
                    // Classification: ROC curve with active threshold pointer
                    <AreaChart data={metrics.rocData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorROC" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#161622" vertical={false} />
                      <XAxis dataKey="x" stroke="#666" fontSize={9} tickLine={false} axisLine={false} label={{ value: "False Positive Rate (1-Specificity)", position: "insideBottom", offset: -5, fill: "#555", fontSize: 8 }} />
                      <YAxis stroke="#666" fontSize={9} tickLine={false} axisLine={false} label={{ value: "True Positive Rate (Sensitivity)", angle: -90, position: "insideLeft", offset: 10, fill: "#555", fontSize: 8 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#09090e", border: "1px solid #1e1e2f", fontSize: "10px", borderRadius: "8px" }}
                        itemStyle={{ color: "#8b5cf6" }}
                      />
                      <Area type="monotone" dataKey="y" stroke="#6366f1" fillOpacity={1} fill="url(#colorROC)" strokeWidth={2} name="True Positive Rate" />
                      {/* Dotted random guess line */}
                      <Line type="monotone" data={[{x:0, y:0}, {x:1, y:1}]} dataKey="y" stroke="#ffffff" strokeOpacity={0.15} strokeDasharray="4 4" strokeWidth={1} dot={false} activeDot={false} />
                    </AreaChart>
                  ) : (
                    // Regression: Epoch Loss convergence curves
                    <LineChart data={lossData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#161622" vertical={false} />
                      <XAxis dataKey="epoch" stroke="#666" fontSize={9} tickLine={false} axisLine={false} label={{ value: "Epoch iterations", position: "insideBottom", offset: -5, fill: "#555", fontSize: 8 }} />
                      <YAxis stroke="#666" fontSize={9} tickLine={false} axisLine={false} label={{ value: "Objective MSE Loss", angle: -90, position: "insideLeft", offset: 10, fill: "#555", fontSize: 8 }} />
                      <Tooltip contentStyle={{ backgroundColor: "#09090e", border: "1px solid #1e1e2f", fontSize: "10px", borderRadius: "8px" }} />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 9, fontFamily: "monospace", textTransform: "uppercase" }} />
                      <Line type="monotone" dataKey="trainLoss" stroke="#6366f1" strokeWidth={2} name="Train Loss Vector" dot={false} />
                      <Line type="monotone" dataKey="valLoss" stroke="#d946ef" strokeWidth={2} name="Val Loss Vector" dot={false} />
                    </LineChart>
                  )
                ) : activePlot === "scatter" ? (
                  // Multi-feature custom data scatter chart
                  <ScatterChart margin={{ top: 15, right: 15, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#161622" />
                    <XAxis
                      type="number"
                      dataKey={selectedXFeature}
                      name={selectedXFeature}
                      stroke="#666"
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="number"
                      dataKey={selectedYFeature}
                      name={selectedYFeature}
                      stroke="#666"
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3", stroke: "#6366f1", strokeWidth: 1 }}
                      contentStyle={{ backgroundColor: "#09090e", border: "1px solid #1e1e2f", fontSize: "10px", borderRadius: "8px" }}
                    />
                    <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 9, fontFamily: "monospace", textTransform: "uppercase" }} />
                    {/* General actual / simulated records */}
                    <Scatter
                      name="General Dataset Records"
                      data={scatterData.filter(pt => !pt.isCustom)}
                      fill="#6366f1"
                      fillOpacity={0.6}
                    />
                    {/* Custom added user predictions */}
                    <Scatter
                      name="User Custom Inputs"
                      data={scatterData.filter(pt => pt.isCustom)}
                      fill="#eab308"
                      shape="star"
                    />
                  </ScatterChart>
                ) : activePlot === "features" ? (
                  // Horizontal Feature importance breakdown
                  <BarChart
                    layout="vertical"
                    data={featureImportanceData}
                    margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#161622" horizontal={false} />
                    <XAxis type="number" stroke="#666" fontSize={9} tickLine={false} axisLine={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      stroke="#a5b4fc"
                      fontSize={8}
                      tickLine={false}
                      axisLine={false}
                      width={80}
                    />
                    <Tooltip contentStyle={{ backgroundColor: "#09090e", border: "1px solid #1e1e2f", fontSize: "10px", borderRadius: "8px" }} />
                    <Bar dataKey="importance" fill="#4f46e5" radius={[0, 4, 4, 0]} name="Relative weight %">
                      {featureImportanceData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={index === 0 ? "#6366f1" : index === 1 ? "#4f46e5" : "#312e81"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  // Residual spreads
                  <BarChart data={residualData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#161622" vertical={false} />
                    <XAxis dataKey="range" stroke="#666" fontSize={9} tickLine={false} axisLine={false} />
                    <YAxis stroke="#666" fontSize={9} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#09090e", border: "1px solid #1e1e2f", fontSize: "10px", borderRadius: "8px" }} />
                    <Bar dataKey="count" fill="#d946ef" radius={[4, 4, 0, 0]} name="Residual frequency count" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 border-t border-white/5 gap-4">
            <div className="flex gap-6 items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-mono text-slate-400 uppercase">Dataset Instances</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#eab308]" />
                <span className="text-[10px] font-mono text-slate-400 uppercase">Your custom data points</span>
              </div>
            </div>
            <div className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-semibold">
              Plot Engine: Recharts v2.10 • Active
            </div>
          </div>
        </div>

        {/* Right Panel: Dynamic Controls & Predictor (col-span-1) */}
        <div className="glass-card border border-white/5 p-6 flex flex-col gap-6 rounded-2xl bg-black/40 text-left font-sans select-text">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
              <Sliders size={16} /> Interactive Playground
            </h3>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Control plots & add custom records
            </p>
          </div>

          {/* Plot Controls Section */}
          <div className="space-y-4">
            {activePlot === "performance" && isClassification && (
              <div className="p-3 bg-[#0c0c12]/80 border border-white/5 rounded-xl space-y-2">
                <div className="flex justify-between text-[9px] font-mono text-slate-400 uppercase tracking-wider">
                  <span>Decision Threshold</span>
                  <span className="text-indigo-400 font-bold">{decisionThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.05"
                  value={decisionThreshold}
                  onChange={(e) => setDecisionThreshold(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#1a1a24] rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <p className="text-[8px] font-mono text-slate-500 leading-normal uppercase">
                  Drag threshold to dynamically simulate boundary trade-offs between precision and recall vectors.
                </p>
              </div>
            )}

            {activePlot === "scatter" && (
              <div className="p-3 bg-[#0c0c12]/80 border border-white/5 rounded-xl grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">X-Axis Variable</label>
                  <select
                    value={selectedXFeature}
                    onChange={(e) => setSelectedXFeature(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-lg text-xs py-1.5 px-2 text-slate-200 font-mono outline-none focus:border-indigo-500/50"
                  >
                    {dataset.columns.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">Y-Axis Variable</label>
                  <select
                    value={selectedYFeature}
                    onChange={(e) => setSelectedYFeature(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-lg text-xs py-1.5 px-2 text-slate-200 font-mono outline-none focus:border-indigo-500/50"
                  >
                    {dataset.columns.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Case prediction input Form */}
          <form onSubmit={handlePredict} className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              <div className="text-[9px] font-mono text-slate-400 uppercase tracking-widest border-b border-white/5 pb-1 flex items-center justify-between">
                <span>Custom Feature Vector values</span>
                <span className="text-[8px] text-indigo-400">Target: {targetCol}</span>
              </div>
              
              <div className="grid grid-cols-1 gap-2.5">
                {featureCols.map((col) => (
                  <div key={col} className="flex items-center justify-between gap-2 text-xs border-b border-white/5 pb-1">
                    <span className="text-[9px] font-mono text-slate-400 uppercase max-w-[120px] truncate" title={col}>
                      {col}
                    </span>
                    <input
                      type="number"
                      step="any"
                      required
                      value={customInputs[col] || "0"}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomInputs(prev => ({ ...prev, [col]: val }));
                      }}
                      className="bg-black border border-white/5 rounded-lg text-xs py-1 px-2 text-right w-24 text-indigo-300 font-mono focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 border-none text-white font-sans text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play size={12} className="fill-current" />
                <span>Predict & Add To Plot</span>
              </button>

              {predictionResult !== null && (
                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span className="text-[9px] font-mono text-slate-300 uppercase tracking-widest font-semibold">Predicted Outcome:</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-300 bg-black/60 px-2 py-0.5 rounded border border-white/5 uppercase">
                    {predictionResult}
                  </span>
                </div>
              )}
            </div>
          </form>

          {/* Micro logs viewport for interactive evaluation */}
          <div className="space-y-1.5">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block">Predictor Activity Terminal</span>
            <div className="h-16 bg-black border border-white/5 rounded-lg p-2 font-mono text-[8px] text-slate-400 overflow-y-auto space-y-1 uppercase leading-normal">
              {predictionLog.map((log, lIdx) => (
                <div key={lIdx} className={log.includes(" classified") ? "text-indigo-400" : log.includes(" outcome") ? "text-indigo-300" : "text-slate-500"}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Comparative Algorithm Advisor Matrix */}
      <div className="glass-card border border-white/5 p-6 rounded-2xl bg-[#0b0b0f]/80 space-y-6 font-sans">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold tracking-wide text-indigo-400 uppercase flex items-center gap-2">
              <Award size={20} /> Algorithm Suitability & Selection Advisor
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Compare {dataset.name} traits against other algorithms to determine the absolute best choice
            </p>
          </div>
          <div className="flex items-center gap-2 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            <Star size={12} className="text-indigo-400 fill-indigo-400 animate-pulse" />
            <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
              Optimal Match Detected
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Benchmarking Table (col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest border-b border-white/5 pb-2">
              Candidate Algorithm Suitability Spectrum
            </div>
            
            <div className="space-y-3.5">
              {alternativeAlgos.map((algo) => {
                const isCurrentModel = model.toLowerCase().replace(/\s/g, "").includes(algo.name.toLowerCase().replace(/\s/g, "").substring(0, 8));
                
                return (
                  <div
                    key={algo.name}
                    className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isCurrentModel
                        ? "bg-indigo-500/10 border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.05)]"
                        : "bg-black/30 border-white/5 hover:border-white/10"
                    }`}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold text-white uppercase tracking-tight">
                          {algo.name}
                        </span>
                        {isCurrentModel && (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono bg-indigo-600 text-white font-bold tracking-widest uppercase">
                            Currently Active
                          </span>
                        )}
                        {algo.name === recommendationTitle && (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono bg-amber-500/25 text-amber-300 border border-amber-500/30 font-bold tracking-widest uppercase flex items-center gap-1">
                            <Star size={8} className="fill-current" /> Expert Pick
                          </span>
                        )}
                      </div>

                      {/* Suitability score bar */}
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-black rounded-full overflow-hidden">
                          <div
                            style={{ width: `${algo.suitability}%` }}
                            className={`h-full rounded-full ${
                              algo.name === recommendationTitle
                                ? "bg-gradient-to-r from-amber-500 to-indigo-500"
                                : "bg-indigo-500"
                            }`}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-300 font-bold w-8 text-right">
                          {algo.suitability}%
                        </span>
                      </div>

                      {/* Micro Specs */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                        <span>Latency: <span className="text-slate-400 font-sans">{algo.latency}</span></span>
                        <span className="hidden sm:inline text-indigo-500/30">•</span>
                        <span>Complexity: <span className="text-slate-400 font-sans">{algo.complexity}</span></span>
                        <span className="hidden sm:inline text-indigo-500/30">•</span>
                        <span>Explainability: <span className="text-slate-400 font-sans">{algo.interpretability}</span></span>
                      </div>
                      <div className="text-[10px] text-slate-400 leading-normal italic font-sans">
                        &quot;{algo.advantage}&quot;
                      </div>
                    </div>

                    <div className="shrink-0 flex sm:flex-col items-end gap-2 justify-between border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                      {isCurrentModel ? (
                        <div className="px-3.5 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-mono uppercase tracking-widest font-bold">
                          Selected
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRetrainWithModel?.(algo.name)}
                          className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-200 text-black border-none text-[9px] font-bold uppercase tracking-widest transition-all cursor-pointer shadow-sm flex items-center gap-1.5 group"
                        >
                          <Shuffle size={10} className="group-hover:rotate-180 transition-transform duration-500" />
                          <span>Swap & Train</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Recommendation Card */}
          <div className="bg-gradient-to-b from-indigo-950/20 to-black p-5 rounded-2xl border border-indigo-500/15 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-indigo-400 font-bold">
                <ShieldCheck size={18} className="text-indigo-400" />
                <span className="text-[10px] font-mono uppercase tracking-widest">BV-Advisor Recommendation</span>
              </div>
              
              <div className="space-y-1 text-left">
                <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">
                  Recommended Algorithm
                </h4>
                <div className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                  {recommendationTitle}
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-sans text-left">
                {recommendationExplanation}
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 space-y-2.5">
              <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">
                Key Parameters breakdown
              </div>
              <div className="space-y-1.5 text-[10px] font-mono uppercase">
                <div className="flex justify-between">
                  <span className="text-slate-500">Max Accuracy Potential</span>
                  <span className="text-indigo-400 font-bold">⭐⭐⭐⭐⭐</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Resource Overhead</span>
                  <span className="text-indigo-400 font-bold">
                    {recommendationTitle.includes("XGBoost") || recommendationTitle.includes("Boosting") ? "⭐⭐⭐⭐☆" : "⭐⭐⭐☆☆"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Training Speed</span>
                  <span className="text-indigo-400 font-bold">⭐⭐⭐⭐☆</span>
                </div>
              </div>

              {model !== recommendationTitle && (
                <button
                  type="button"
                  onClick={() => onRetrainWithModel?.(recommendationTitle)}
                  className="w-full mt-2 py-2 bg-indigo-600 hover:bg-indigo-500 border-none text-white font-sans text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Shuffle size={11} />
                  <span>Switch to Recommended</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Code pipeline code renderer */}
      <CodePreview modelName={model} dataset={dataset} />
        </>
      ) : (
        <BusinessAgent dataset={dataset} metrics={metrics} modelName={model} />
      )}
    </motion.div>
  );
};
