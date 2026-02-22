import React from 'react';
import { Zap, BarChart3, Sparkles } from 'lucide-react';

interface NavbarProps {
    onNavigate: (view: 'home' | 'enhancer') => void;
    currentView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentView }) => {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 bg-slate-950/50 backdrop-blur-xl border-b border-white/10">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => onNavigate('home')}
                >
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-transform">
                        <Zap className="text-white w-6 h-6 fill-current" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-white">
                            AI <span className="text-primary-400">PromptBench</span>
                        </h1>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold -mt-1">
                            The AI Performance Standard
                        </p>
                    </div>
                </div>

                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
                    <button onClick={() => onNavigate('home')} className={`hover:text-primary-400 transition-colors ${currentView === 'home' ? 'text-primary-400' : ''}`}>Benchmarks</button>
                    <button onClick={() => alert('Advanced comparison tools coming soon!')} className="hover:text-primary-400 transition-colors">Compare</button>
                    <button onClick={() => alert('Community leaderboard coming soon!')} className="hover:text-primary-400 transition-colors">Leaderboard</button>
                    <button onClick={() => alert('Detailed analytics dashboard coming soon!')} className="hover:text-primary-400 transition-colors flex items-center gap-1.5">
                        <BarChart3 className="w-4 h-4" />
                        Analytics
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => onNavigate('enhancer')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all shadow-lg active:scale-95 ${currentView === 'enhancer'
                                ? 'bg-primary-500 text-white shadow-primary-500/20'
                                : 'bg-white/5 text-primary-400 border border-primary-500/20 hover:bg-white/10'
                            }`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Prompt Enhancer
                    </button>
                    <div className="h-4 w-px bg-white/10" />
                    <button className="px-5 py-2 bg-white text-slate-950 rounded-full font-semibold text-sm hover:bg-slate-200 transition-all shadow-lg shadow-white/5 active:scale-95">
                        Get Pro
                    </button>
                </div>
            </div>
        </nav>
    );
};
