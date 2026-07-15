import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Terminal, X } from "lucide-react";

interface LogsWidgetProps {
  logs: string[];
  isOpen: boolean;
  onClose: () => void;
}

export const LogsWidget: React.FC<LogsWidgetProps> = ({ logs, isOpen, onClose }) => {
  const panelEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (panelEndRef.current) {
      panelEndRef.current.scrollTop = panelEndRef.current.scrollHeight;
    }
  }, [logs, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="logs-panel-container"
          initial={{ y: 300, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 300, opacity: 0 }}
          className="fixed bottom-4 right-4 w-full max-w-md z-50 px-4 sm:px-0"
        >
          <div className="glass-card border border-indigo-500/20 bg-black/95 rounded-xl shadow-[0_0_25px_rgba(99,102,241,0.15)] overflow-hidden flex flex-col h-64 font-sans">
            {/* Header toolbar */}
            <div className="bg-white/5 px-4 py-2 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <Terminal size={16} className="text-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                  System Logs
                </span>
              </div>
              <button
                type="button"
                id="close-logs-btn"
                onClick={onClose}
                className="hover:text-indigo-400 text-slate-500 transition-colors cursor-pointer bg-transparent border-none"
                aria-label="Close logs"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable logs track */}
            <div
              ref={panelEndRef}
              className="p-4 font-mono text-[10px] overflow-y-auto flex-1 space-y-1.5 scrollbar-thin scrollbar-thumb-indigo-500/20 text-left"
            >
              {logs.map((log, index) => (
                <div key={index} className="flex gap-2 text-left items-start leading-normal">
                  <span className="text-indigo-500/50 shrink-0 select-none">
                    [{new Date().toLocaleTimeString()}]
                  </span>
                  <span className={log.startsWith("ERROR") ? "text-red-400 font-bold" : "text-slate-300"}>
                    {log}
                  </span>
                </div>
              ))}
              {/* Pulsing prompt indicator */}
              <motion.div
                animate={{ opacity: [0, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="w-2 h-4 bg-indigo-500 inline-block ml-1 align-middle"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
