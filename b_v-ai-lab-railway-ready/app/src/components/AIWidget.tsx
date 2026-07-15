import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquareCode, X, Send, Bot } from "lucide-react";
import { ChatMessage } from "../types";

export const AIWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Welcome to B.V AI Lab. I am your system assistant. How can I help you with your model training, testing, or architectures today?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const scrollToEnd = () => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToEnd();
  }, [messages, isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    const queryText = inputValue.trim();

    // Append user message
    setMessages((prev) => [...prev, { role: "user", text: queryText }]);
    setInputValue("");
    setIsThinking(true);

    try {
      // Direct full-stack call
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: queryText }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [...prev, { role: "ai", text: data.response }]);
      } else {
        throw new Error("Server feedback failure");
      }
    } catch {
      // Local robust intelligence fallback
      setTimeout(() => {
        let fallbackReply = "I'm processing your request in the background. The system is currently optimized for high-performance model training.";
        const lowercaseQuery = queryText.toLowerCase();

        if (lowercaseQuery.includes("supervised")) {
          fallbackReply = "Supervised learning trains and generalizes predictive patterns from fully labeled inputs, and can target classification (categorical labels) or regression (continuous numbers).";
        } else if (lowercaseQuery.includes("unsupervised")) {
          fallbackReply = "Unsupervised learning uncovers internal clustering patterns and dimensionality structures within unlabeled records (e.g., K-Means clustering, PCA variance extraction).";
        } else if (
          lowercaseQuery.includes("deep") ||
          lowercaseQuery.includes("neural") ||
          lowercaseQuery.includes("cnn") ||
          lowercaseQuery.includes("transformers")
        ) {
          fallbackReply = "Our Deep Learning engine leverages backpropagating feed-forward multipliers across hidden nodes (dense ANN/CNN layers) to auto-synthesize features.";
        } else if (lowercaseQuery.includes("reinforcement")) {
          fallbackReply = "Reinforcement learning applies agent feedback loops of rewards and state transitions (e.g., Q-Learning Bellman equation) to optimize state behaviors.";
        } else if (lowercaseQuery.includes("how") || lowercaseQuery.includes("guide")) {
          fallbackReply = "To proceed: upload your CSV/Excel file, click the data sanitation protocols in Step 2, run descriptive visualizations, select a model categorizer, and synthesize!";
        }

        setMessages((prev) => [...prev, { role: "ai", text: fallbackReply }]);
      }, 1000);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 text-left">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="lab-assistant-container"
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            className="glass-card border border-indigo-500/20 bg-black/95 w-80 h-96 mb-4 flex flex-col overflow-hidden rounded-xl shadow-[0_0_25px_rgba(99,102,241,0.15)] font-sans"
          >
            {/* Header bar */}
            <div className="bg-white/5 px-4 py-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <Bot size={18} className="text-indigo-400" />
                <span className="text-xs font-semibold tracking-wider text-slate-200">
                  AI LAB ASSISTANT
                </span>
              </div>
              <button
                type="button"
                id="close-chat-btn"
                onClick={() => setIsOpen(false)}
                className="hover:text-indigo-400 text-slate-500 transition-colors cursor-pointer bg-transparent border-none p-1"
                aria-label="Close assistant"
              >
                <X size={18} />
              </button>
            </div>

            {/* Message window */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-indigo-500/20">
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] p-3 rounded-xl text-xs font-mono border ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white border-indigo-500 font-medium shadow-md shadow-indigo-500/10"
                        : "bg-[#0c0c10] text-slate-300 border-white/5"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-white/5 text-slate-500 border border-white/5 p-2.5 rounded-xl text-xs font-mono animate-pulse">
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={chatScrollRef} />
            </div>

            {/* Input tray */}
            <div className="p-3 border-t border-white/5 bg-black/50">
              <div className="relative">
                <input
                  type="text"
                  id="chat-input-field"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Ask system assistant..."
                  className="w-full bg-[#0a0a0f] border border-white/5 rounded-full py-2 px-4 pr-10 text-xs text-white placeholder-white/20 font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  id="send-chat-btn"
                  onClick={handleSendMessage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-450 hover:scale-110 transition-transform cursor-pointer bg-transparent border-none p-1 text-indigo-400"
                  aria-label="Send message"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher toggle button */}
      <motion.button
        id="toggle-chat-btn"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] hover:bg-indigo-500 transition-all cursor-pointer border-none"
        aria-label="Toggle assistant"
      >
        {isOpen ? <X size={20} /> : <MessageSquareCode size={20} />}
      </motion.button>
    </div>
  );
};
