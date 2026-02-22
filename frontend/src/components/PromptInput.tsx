import React, { useState } from 'react';
import { Send, Filter } from 'lucide-react';

interface PromptInputProps {
    onRun: (prompt: string) => void;
    isLoading: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ onRun, isLoading }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim()) {
            onRun(prompt);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto mt-24 mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="glass-panel p-1 border-white/20 shadow-2xl shadow-primary-500/10">
                <form onSubmit={handleSubmit} className="relative flex items-center">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Enter your prompt here (e.g., 'Write a high-performance React hook for session management')"
                        className="w-full bg-transparent border-none focus:ring-0 text-slate-100 placeholder:text-slate-500 resize-none py-6 px-8 min-h-[120px] max-h-[300px] text-lg leading-relaxed"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                handleSubmit(e);
                            }
                        }}
                    />
                    <div className="absolute bottom-4 right-4 flex items-center gap-2">
                        <button
                            type="button"
                            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                            title="Prompt Settings"
                        >
                            <Filter className="w-5 h-5" />
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !prompt.trim()}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-primary-500/20 active:scale-95"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-4 h-4" />
                                    <span>Benchmark</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
            <div className="flex items-center gap-4 mt-4 px-2">
                <span className="text-xs text-slate-500 font-medium">Try these:</span>
                <button
                    onClick={() => setPrompt("Explain quantum computing like I'm five.")}
                    className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-slate-300 transition-colors"
                >
                    Quantum Computing
                </button>
                <button
                    onClick={() => setPrompt("Write a Python script to scrape a website and save to CSV.")}
                    className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-slate-300 transition-colors"
                >
                    Web Scraper
                </button>
                <button
                    onClick={() => setPrompt("Suggest 10 unique names for a minimalist habit tracker app.")}
                    className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-slate-300 transition-colors"
                >
                    Naming Labels
                </button>
            </div>
        </div>
    );
};
