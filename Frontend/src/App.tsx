/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import logo from "./logo.png";

import {
  Home,
  LayoutDashboard,
  Info,
  Upload,
  MessageSquare,
  Settings,
  Activity,
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  BookOpen,
  Send,
  User,
  Bot,
  ShieldCheck,
  Zap,
  Globe,
  Sun,
  Moon,
} from "lucide-react";

import { motion, AnimatePresence } from "motion/react";
// Remove Gemini AI import
// const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const API_BASE = import.meta.env.DEV ? "http://localhost:5000" : "";

type Page = "home" | "dashboard" | "about" | "education" | "consult";

interface AnalysisResult {
  diagnosis: string;
  confidence: string;
  explanation: string;
}

interface Message {
  role: "user" | "ai";
  text: string;
}

export default function App() {
  const [activePage, setActivePage] = useState<Page>("home");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Hello! I am your VisiCore AI assistant. How can I help you understand your results or Diabetic Retinopathy today?",

    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDarkMode ? "dark" : "light"
    );
  }, [isDarkMode]);


  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
        // We pass the actual file object for the server
        uploadAndAnalyze(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAndAnalyze = async (file: File) => {
    setIsAnalyzing(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.error) throw new Error(data.error);

      const analysisResult = {
        diagnosis: data.class || "Analysis Complete",
        confidence: data.confidence || "0%",
        explanation: data.explanation || "No additional explanation available.",
      };

      setResult(analysisResult);

      // Also inject the AI explanation into the chat
      if (data.explanation) {
        setChatMessages((prev) => [
          ...prev,
          { role: "ai", text: data.explanation },
        ]);
      }
    } catch (error: any) {
      console.error("Analysis error:", error);
      setResult({
        diagnosis: "Error",
        confidence: "0%",
        explanation:
          error.message ||
          "Failed to analyze image. Please ensure the local server is running.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: chatMessages, // Send previous messages
          diagnosis: result?.diagnosis || "No diagnosis yet",
        }),
      });

      const data = await response.json();

      if (data.reply) {
        setChatMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
      } else {
        throw new Error(data.error || "Failed to get AI response.");
      }
    } catch (error: any) {
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: `Error: ${error.message}` },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const renderHome = () => (
    <div className="space-y-16 py-10">
      <section className="text-center space-y-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-4"
        >
          <Zap size={16} />
          <span>Next-Generation AI Diagnostics</span>
        </motion.div>
        <h1 className="text-6xl sm:text-7xl font-bold tracking-tighter leading-tight">
          The Future of <span className="text-primary">Retinal Care</span> is
          Here.
        </h1>
        <p className="text-xl text-text-muted leading-relaxed">
          VisiCore AI provides professional-grade diabetic retinopathy
          screening using state-of-the-art Vision Transformers. Fast, accurate,
          and accessible from anywhere.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-6">
          <button
            onClick={() => setActivePage("dashboard")}
            className="px-8 py-4 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold text-lg transition-all shadow-xl shadow-primary/20 flex items-center gap-2"
          >
            Get Started <ChevronRight size={20} />
          </button>
          <button
            onClick={() => setActivePage("about")}
            className="px-8 py-4 bg-sidebar hover:bg-card border border-border rounded-2xl font-bold text-lg transition-all"
          >
            Learn More
          </button>

        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {[
          {
            icon: <ShieldCheck className="text-primary" />,
            title: "Secure & Private",
            desc: "Your data never leaves your session. We prioritize clinical privacy.",
          },
          {
            icon: <Zap className="text-primary" />,
            title: "Instant Results",
            desc: "Get detailed severity analysis in under a second using our cloud AI.",
          },
          {
            icon: <Globe className="text-primary" />,
            title: "Global Access",
            desc: "Democratizing eye care for everyone, everywhere, at any time.",
          },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-8 bg-card border border-border rounded-3xl space-y-4 hover:border-primary/30 transition-colors"

          >
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
              {item.icon}
            </div>
            <h3 className="text-xl font-bold">{item.title}</h3>
            <p className="text-text-muted leading-relaxed">{item.desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );

  const renderDashboard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-card backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl">

          <header className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Detection Dashboard</h2>
            <p className="text-text-muted">
              Upload a fundus image for automated diabetic retinopathy
              classification.
            </p>
          </header>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-2xl p-12 text-center hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group relative overflow-hidden"
          >

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*"
            />

            {selectedImage ? (
              <img
                src={selectedImage}
                alt="Preview"
                className="max-h-80 mx-auto rounded-xl shadow-lg"
              />
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <Upload className="text-primary" size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    Drop clinical image here
                  </h3>
                  <p className="text-text-muted text-sm">
                    Supports High-Res Fundus Photography (JPG, PNG)
                  </p>
                </div>
              </div>
            )}
          </div>

          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-8 flex flex-col items-center justify-center space-y-4"
              >
                <Loader2 className="animate-spin text-primary" size={48} />
                <p className="text-primary font-medium">
                  AI Engine Analyzing Retinal Features...
                </p>
              </motion.div>
            )}

            {result && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-6 bg-sidebar rounded-2xl border border-border"

              >
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="text-success" size={20} />
                  <span className="text-xs font-bold uppercase tracking-wider text-success bg-success/10 px-3 py-1 rounded-full">
                    Analysis Finalized
                  </span>
                </div>

                <div className="mb-6">
                  <p className="text-text-muted text-sm mb-1">
                    Detected Severity
                  </p>
                  <h3 className="text-4xl font-bold gradient-text">
                    {result.diagnosis}
                  </h3>

                </div>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">AI Confidence</span>
                    <span className="text-accent font-bold">
                      {result.confidence}
                    </span>
                  </div>
                  <div className="h-2 bg-sidebar rounded-full overflow-hidden">

                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: result.confidence }}
                      className="h-full bg-gradient-to-r from-primary to-accent"
                    />
                  </div>
                </div>

                <p className="text-text-muted leading-relaxed mb-8">
                  {result.explanation}
                </p>

                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setResult(null);
                  }}
                  className="w-full py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all shadow-lg shadow-primary/20"
                >
                  Run New Analysis
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-card backdrop-blur-xl border border-white/10 rounded-3xl p-6">
          <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">
            Session Info
          </h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Inference Latency</span>
              <span className="text-lg font-semibold">12.4ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Model Version</span>
              <span className="text-lg font-semibold">ViT-B/16</span>
            </div>
          </div>
        </div>

        <div className="bg-card backdrop-blur-xl border border-border rounded-3xl p-6">

          <h4 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">
            Security & Privacy
          </h4>
          <p className="text-sm text-text-muted leading-relaxed">
            All clinical images are processed in real-time. We do not store
            patient data or retinal scans on our servers.
          </p>
        </div>

        <div className="bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="text-primary" />
            <h4 className="font-bold">System Health</h4>
          </div>
          <p className="text-sm text-success font-medium flex items-center gap-2">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
            AI Engine Online
          </p>
        </div>
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header>
        <h2 className="text-4xl font-bold mb-4">About the System</h2>
        <p className="text-text-muted text-lg">
          A deep dive into the technology powering VisiCore AI.
        </p>
      </header>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            icon: <Bot className="text-primary" />,
            title: "Vision Transformer Architecture",
            desc: "Our system uses a Vision Transformer (ViT) that applies self-attention mechanisms to understand global dependencies in retinal images.",
          },
          {
            icon: <Activity className="text-accent" />,
            title: "Advanced Pre-processing",
            desc: "Automatic circular cropping and CLAHE normalization to ensure consistency across different clinical cameras.",
          },
          {
            icon: <Loader2 className="text-primary" />,
            title: "Real-time Inference",
            desc: "Optimized for rapid clinical workflows, providing results in less than a second once the image is processed.",
          },
          {
            icon: <Eye className="text-accent" />,
            title: "Clinical Integration",
            desc: "Designed to be integrated into existing hospital management systems via secure API endpoints.",
          },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-card border border-border p-8 rounded-3xl space-y-4"
          >
            <div className="w-12 h-12 bg-sidebar rounded-2xl flex items-center justify-center">

              {item.icon}
            </div>
            <h3 className="text-xl font-bold">{item.title}</h3>
            <p className="text-text-muted leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header>
        <h2 className="text-4xl font-bold mb-4">
          Diabetic Retinopathy Education
        </h2>
        <p className="text-text-muted text-lg">
          Understanding the stages of DR and clinical implications.
        </p>
      </header>

      <div className="bg-card border border-border rounded-3xl overflow-hidden">

        {[
          {
            stage: "Stage 0",
            title: "No DR",
            desc: "No retinal lesions are visible. Regular annual checks are recommended.",
            color: "text-success",
          },
          {
            stage: "Stage 1",
            title: "Mild NPDR",
            desc: "Only microaneurysms occur. These are small areas of swelling in the blood vessels.",
            color: "text-primary",
          },
          {
            stage: "Stage 2",
            title: "Moderate NPDR",
            desc: "Blood vessels may swell and distort, losing their ability to transport blood.",
            color: "text-warning",
          },
          {
            stage: "Stage 3",
            title: "Severe NPDR",
            desc: "Many sections of blood vessels are blocked, causing the retina to secrete growth factors.",
            color: "text-danger",
          },
          {
            stage: "Stage 4",
            title: "Proliferative DR",
            desc: "Advanced stage where new, fragile blood vessels grow across the retina.",
            color: "text-purple-500",
          },
        ].map((item, i) => (
          <div
            key={i}
            className="p-6 border-b border-border last:border-0 hover:bg-sidebar transition-colors flex gap-6"
          >

            <div className={`min-w-[100px] font-bold ${item.color}`}>
              {item.stage}
            </div>
            <div>
              <strong className="block mb-1">{item.title}</strong>
              <p className="text-text-muted text-sm">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-text-muted italic">
        * Note: This AI system is a screening tool. Diagnosis should always be
        confirmed by a board-certified ophthalmologist.
      </p>
    </div>
  );

  const renderConsult = () => (
    <div className="h-[calc(100vh-200px)] flex flex-col space-y-6 max-w-5xl mx-auto">
      <header>
        <h2 className="text-3xl font-bold mb-2">AI Health Consult</h2>
        <p className="text-text-muted">
          Discuss your screening results and ask questions about Diabetic
          Retinopathy.
        </p>
      </header>

      <div className="flex-1 bg-card border border-border rounded-3xl flex flex-col overflow-hidden shadow-2xl">

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex gap-3 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-primary" : "bg-sidebar"}`}
                >
                  {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div
                  className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === "user" ? "bg-primary text-white rounded-tr-none" : "bg-sidebar text-text-main rounded-tl-none border border-border"}`}
                >

                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="p-4 bg-sidebar rounded-2xl rounded-tl-none border border-border">

                  <Loader2 className="animate-spin text-text-muted" size={16} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-sidebar border-t border-border">
          <div className="flex gap-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Ask a question about your diagnosis..."
              className="flex-1 bg-sidebar border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
            />

            <button
              onClick={handleSendMessage}
              disabled={isChatLoading}
              className="w-12 h-12 bg-primary hover:bg-primary/90 rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-sidebar/80 backdrop-blur-md border-b border-border px-6 py-4">

        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 overflow-hidden">
              <img src={logo} alt="VisiCore Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">VisiCore AI</h1>

          </div>

          <nav className="flex items-center gap-1">
            {[
              { id: "home", icon: <Home size={18} />, label: "Home" },
              {
                id: "dashboard",
                icon: <LayoutDashboard size={18} />,
                label: "Dashboard",
              },
              { id: "about", icon: <Info size={18} />, label: "About" },
              {
                id: "education",
                icon: <BookOpen size={18} />,
                label: "Education",
              },
              {
                id: "consult",
                icon: <MessageSquare size={18} />,
                label: "Consult",
              },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id as Page)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                  activePage === item.id
                    ? "bg-primary/10 text-primary"
                    : "text-text-muted hover:bg-white/5 hover:text-text-main"
                }`}
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
            <div className="w-px h-6 bg-border mx-2" />
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2.5 rounded-xl bg-sidebar text-text-main border border-border hover:bg-primary/10 hover:text-primary transition-all shadow-sm"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </nav>

        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-10">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activePage === "home" && renderHome()}
              {activePage === "dashboard" && renderDashboard()}
              {activePage === "about" && renderAbout()}
              {activePage === "education" && renderEducation()}
              {activePage === "consult" && renderConsult()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
