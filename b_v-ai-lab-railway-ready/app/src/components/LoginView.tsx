import React, { useState } from "react";
import { motion } from "motion/react";
import { Lock, AlertCircle } from "lucide-react";

const APP_PASSWORD = "Vinay@2003";
export const AUTH_STORAGE_KEY = "bv_ai_lab_authed";

interface LoginViewProps {
  appName: string;
  onSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ appName, onSuccess }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === APP_PASSWORD) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      setError("");
      onSuccess();
    } else {
      setError("Incorrect password. Access denied.");
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#0a0a0a] text-slate-200 px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card border border-white/5 p-8 rounded-2xl w-full max-w-sm bg-[#141414] space-y-6 relative overflow-hidden shadow-2xl"
      >
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
            <Lock size={20} className="text-white" />
          </div>
          <h1 className="text-sm font-bold text-white uppercase font-sans tracking-wide">
            {appName}
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
            Authentication Required
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="text-slate-400 uppercase text-[10px] tracking-wider block font-mono"
            >
              Access Password
            </label>
            <input
              type="password"
              id="login-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoFocus
              className="w-full bg-[#0a0a0a] border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none placeholder-white/25"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-[10px] text-red-400 font-mono uppercase tracking-wide">
              <AlertCircle size={14} className="shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            id="login-submit-btn"
            className="w-full py-2.5 rounded-xl bg-white text-black hover:bg-slate-100 font-sans text-[10px] font-bold uppercase transition-all cursor-pointer border-none shadow-md"
          >
            Unlock Access
          </button>
        </form>
      </motion.div>
    </div>
  );
};
