import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Navbar } from './components/Navbar';
import { PromptInput } from './components/PromptInput';
import { ComparisonDashboard } from './components/ComparisonDashboard';
import { HistorySidebar } from './components/HistorySidebar';
import { PromptEnhancerView } from './components/PromptEnhancerView';
import type { ModelResult } from '../../backend/src/adapters/BaseAdapter';
import { BarChart3, ShieldCheck, Zap, Globe, History as HistoryIcon } from 'lucide-react';

interface HistoryItem {
  id: number;
  prompt: string;
  created_at: string;
  result_count: number;
}

function App() {
  const [results, setResults] = useState<ModelResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'enhancer'>('home');

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/history');
      setHistory(response.data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const selectHistoryItem = async (id: number) => {
    setIsLoading(true);
    setIsHistoryOpen(false);
    try {
      const response = await axios.get(`http://localhost:3001/api/history/${id}`);
      // The backend returns results in a slightly different format (snake_case in DB)
      // We need to normalize them if they don't match exactly
      const normalizedResults = response.data.results.map((r: any) => ({
        model: r.model_name,
        output: r.output,
        latency_ms: r.latency_ms,
        input_tokens: r.input_tokens,
        output_tokens: r.output_tokens,
        total_tokens: (r.input_tokens || 0) + (r.output_tokens || 0),
        timestamp: r.timestamp,
        error: r.error
      }));
      setResults(normalizedResults);
    } catch (err) {
      console.error('Failed to fetch history item', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const runBenchmark = async (prompt: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.post('http://localhost:3001/api/benchmark', { prompt });
      setResults(response.data.results);
      fetchHistory(); // Refresh history after new benchmark
    } catch (err: any) {
      console.error(err);
      setError('Failed to connect to the benchmark server. Please ensure the backend is running.');
      // Fallback for demo if backend is not reachable but we want to see UI works
      // Actually let's not fallback, better to have real feedback
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-primary-500/30">
      <HistorySidebar
        items={history}
        isOpen={isHistoryOpen}
        onToggle={() => setIsHistoryOpen(false)}
        onSelectItem={selectHistoryItem}
      />

      <Navbar currentView={currentView} onNavigate={setCurrentView} />

      <button
        onClick={() => setIsHistoryOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-primary-500 hover:bg-primary-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-primary-500/40 transition-transform hover:scale-110 active:scale-95"
      >
        <HistoryIcon className="w-6 h-6" />
      </button>

      <main className="pt-20">
        {currentView === 'home' ? (
          <>
            {/* Hero Section */}
            <section className="relative px-6 py-12 text-center overflow-hidden">
              {/* Background blurred circles */}
              <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-primary-600/10 rounded-full blur-[120px] pointer-events-none" />
              <div className="absolute top-1/3 right-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

              <div className="max-w-3xl mx-auto space-y-6 relative z-10 animate-in fade-in slide-in-from-top-4 duration-1000">
                <h2 className="text-5xl md:text-6xl font-black tracking-tight leading-tight">
                  Benchmark, Compare, and <span className="gradient-text">Optimize</span>
                </h2>
                <p className="text-lg text-slate-400 font-medium">
                  The professional standard for evaluating AI models. Simultanously test GPT, Claude, Gemini, and more. Track latency, cost, and quality in real-time.
                </p>
              </div>

              <PromptInput onRun={runBenchmark} isLoading={isLoading} />

              {error && (
                <div className="max-w-2xl mx-auto px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium animate-bounce">
                  {error}
                </div>
              )}
            </section>

            {/* Results Section */}
            {results.length > 0 && <ComparisonDashboard results={results} />}

            {/* Features / Empty State */}
            {results.length === 0 && !isLoading && (
              <section className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <FeatureCard
                  icon={<Zap className="w-6 h-6 text-primary-400" />}
                  title="True Simultaneity"
                  description="Low-latency orchestrator sends prompts to every model in parallel for accurate relative timing."
                />
                <FeatureCard
                  icon={<BarChart3 className="w-6 h-6 text-blue-400" />}
                  title="Detailed Metrics"
                  description="Track tokens, cost estimates, and latency with millisecond precision for every single run."
                />
                <FeatureCard
                  icon={<ShieldCheck className="w-6 h-6 text-emerald-400" />}
                  title="Decision Engine"
                  description="Identify the best model for your specific task: React coding, SQL, or creative writing."
                />
              </section>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-24 gap-6">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Globe className="w-8 h-8 text-primary-400 animate-pulse" />
                  </div>
                </div>
                <div className="space-y-2 text-center">
                  <p className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-blue-400">
                    Orchestrating AI Models...
                  </p>
                  <p className="text-slate-500 text-sm animate-pulse">Running adapters for OpenAI, Claude, and Gemini</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <PromptEnhancerView />
        )}
      </main>

      <footer className="mt-24 py-12 border-t border-white/5 text-center text-slate-600 text-sm">
        <p>© 2026 AI PromptBench. Built for the next generation of AI developers.</p>
      </footer>
    </div>
  );
}

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="glass-panel p-8 group hover:border-white/20 transition-all hover:-translate-y-1">
    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/5 group-hover:border-white/10 transition-colors">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-100 mb-3">{title}</h3>
    <p className="text-slate-400 leading-relaxed text-sm">{description}</p>
  </div>
);

export default App;
