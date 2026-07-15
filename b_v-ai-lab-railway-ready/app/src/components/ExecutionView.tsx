import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Cpu, RotateCcw, Database, Play, Check } from "lucide-react";
import { Dataset, PerformanceMetrics } from "../types";

interface ExecutionViewProps {
  model: string;
  dataset: Dataset;
  cores: number;
  onComplete: (metrics: PerformanceMetrics) => void;
  addLog: (logMessage: string) => void;
}

interface TrainingPhase {
  name: string;
  sub: string;
  duration: number;
}

export const ExecutionView: React.FC<ExecutionViewProps> = ({
  model,
  dataset,
  cores,
  onComplete,
  addLog,
}) => {
  const [progress, setProgress] = useState(0);
  const [currentPhaseName, setCurrentPhaseName] = useState("INITIALIZING");
  const [currentPhaseSub, setCurrentPhaseSub] = useState("Loading weights...");

  // Simulating hardware acceleration by shortening processing duration for higher core count
  const speedUpFactor = Math.max(0.35, 1.2 - (cores - 1) * 0.095); // up to ~3x faster at 10 cores
  
  const phases: TrainingPhase[] = [
    { name: "INITIALIZING", sub: `Loading weights on ${cores} cores...`, duration: Math.round(1500 * speedUpFactor) },
    { name: "PRE-PROCESSING", sub: `Vectorizing dataset with ${cores} active threads...`, duration: Math.round(2000 * speedUpFactor) },
    { name: "TRAINING", sub: `Backpropagating on ${cores} parallel workers...`, duration: Math.round(3500 * speedUpFactor) },
    { name: "VALIDATING", sub: `Cross-validation matrix aggregation...`, duration: Math.round(2000 * speedUpFactor) },
    { name: "TESTING", sub: "Evaluating statistical scores...", duration: Math.round(1500 * speedUpFactor) },
  ];

  useEffect(() => {
    addLog(`Neural synthesis started. Allocating ${cores} active CPU Cores for dataset processing.`);
    if (cores >= 9) {
      addLog(`[WARNING] CPU Saturated Hyper-Threading mode enabled. Targeting extreme parallel execution.`);
    } else if (cores >= 5) {
      addLog(`Distributed parallel engine spawned across ${cores} dedicated processes.`);
    } else {
      addLog(`Processing dataset under standard threading regime using ${cores} workers.`);
    }

    let currentPhaseIdx = 0;
    let phaseStartTime = Date.now();

    const interval = setInterval(() => {
      const elapsedSincePhaseStart = Date.now() - phaseStartTime;
      const currentPhase = phases[currentPhaseIdx];

      if (!currentPhase) {
        clearInterval(interval);
        return;
      }

      // Linear percentage of the current phase
      const phasePercent = Math.min((elapsedSincePhaseStart / currentPhase.duration) * 100, 100);
      
      // Global accumulated percentage
      const globalPercent = (currentPhaseIdx / phases.length) * 100 + phasePercent / phases.length;

      setProgress(globalPercent);
      setCurrentPhaseName(currentPhase.name);
      setCurrentPhaseSub(currentPhase.sub);

      if (phasePercent >= 100) {
        addLog(`Phase ${currentPhase.name} complete.`);
        currentPhaseIdx++;
        phaseStartTime = Date.now();

        if (currentPhaseIdx >= phases.length) {
          clearInterval(interval);
          finishTraining();
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const finishTraining = () => {
    const isClassification = dataset.type === "classification";
    let metrics: PerformanceMetrics;

    if (isClassification) {
      metrics = {
        accuracy: 0.85 + Math.random() * 0.1,
        precision: 0.83 + Math.random() * 0.09,
        recall: 0.81 + Math.random() * 0.1,
        f1: 0.82 + Math.random() * 0.08,
        auc: 0.89 + Math.random() * 0.06,
        logLoss: 0.15 + Math.random() * 0.12,
        specificity: 0.84 + Math.random() * 0.06,
        rocData: Array.from({ length: 11 }).map((_, idx) => {
          const xVal = idx / 10;
          // Curve upwards resembling a smooth ROC curve with slight noise
          const yVal = Math.min(Math.sqrt(xVal) + (Math.random() * 0.05), 1);
          return { x: xVal, y: yVal };
        }),
      };
    } else {
      metrics = {
        r2: 0.78 + Math.random() * 0.14,
        mae: 1.1 + Math.random() * 0.4,
        mse: 2.2 + Math.random() * 0.8,
        rmse: 1.3 + Math.random() * 0.3,
      };
    }

    setTimeout(() => {
      onComplete(metrics);
    }, 500);
  };

  return (
    <motion.div
      id="model-training-layout"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full space-y-12"
    >
      {/* Headings */}
      <div className="text-center space-y-4 font-sans">
        <h2 className="text-4xl font-light tracking-tight text-white uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          Neural Synthesis in Progress
        </h2>
        <p className="text-slate-400 font-mono text-xs uppercase tracking-widest leading-loose">
          Synthesizing <span className="text-indigo-400 font-bold">{model}</span> on{" "}
          <span className="text-indigo-400 font-bold">{dataset.name}</span>
        </p>
      </div>

      {/* Futuristic Orbiting progress dial */}
      <div className="relative w-64 h-64 flex items-center justify-center font-sans">
        {/* Outer dashed spinning orb */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-dashed border-indigo-500/20"
        />

        {/* Medium inverse spinning orb */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 rounded-full border border-indigo-500/10"
        />

        {/* Core pulsing dial element */}
        <div className="absolute inset-8 rounded-full bg-indigo-500/5 flex flex-col items-center justify-center border border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-indigo-400 mb-2"
          >
            <Cpu size={48} />
          </motion.div>
          <div className="text-2xl font-bold font-mono text-indigo-400">
            {Math.round(progress)}%
          </div>
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">
            Synthesizing
          </div>
        </div>

        {/* Orbital satellite badges floating */}
        {[0, 120, 240].map((deg, idx) => (
          <motion.div
            key={idx}
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0"
            style={{ transform: `rotate(${deg}deg)` }}
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#0a0a0a] border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              {idx === 0 ? <RotateCcw size={12} /> : idx === 1 ? <Play size={12} /> : <Check size={12} />}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Phase and Progress indicators */}
      <div className="w-full max-w-md space-y-4 font-sans">
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest text-left">
            <span className="text-indigo-400 font-bold">{currentPhaseName}</span>
            <span className="text-slate-500">{currentPhaseSub}</span>
          </div>

          {/* Bar track */}
          <div className="h-2 w-full bg-black border border-white/5 rounded-full overflow-hidden">
            <motion.div
              style={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(139,92,246,0.6)]"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
