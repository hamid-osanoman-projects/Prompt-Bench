import React from 'react';
import { Timer, Hash, DollarSign, AlertCircle, Crown } from 'lucide-react';
import type { ModelResult } from '../../../backend/src/adapters/BaseAdapter';

interface ResultCardProps {
    result: ModelResult;
    isFeatured?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, isFeatured }) => {
    const isError = !!result.error;
    const isProError = result.error?.toLowerCase().includes('quota') ||
        result.error?.toLowerCase().includes('credit balance') ||
        result.error?.toLowerCase().includes('billing') ||
        result.error?.toLowerCase().includes('api key not valid') ||
        result.error?.toLowerCase().includes('is not found for api version');

    const renderContent = () => {
        if (isError) {
            return (
                <div className="flex flex-col items-center justify-center py-16 px-8 text-center bg-slate-900/20 rounded-2xl border border-white/5">
                    {isProError ? (
                        <>
                            <div className="w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center mb-6 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                                <Crown className="w-12 h-12 text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                            </div>
                            <h4 className="text-xl font-bold text-white mb-2">Expansion Pack Required</h4>
                            <p className="text-slate-400 text-sm max-w-[280px] leading-relaxed mb-8">
                                Benchmarking for this model is restricted to Pro accounts. Please upgrade to unlock.
                            </p>
                            <button
                                onClick={() => alert('Subscription flow coming soon!')}
                                className="px-10 py-3 bg-white text-slate-950 text-xs font-black uppercase tracking-[0.2em] rounded-full transition-all hover:bg-amber-400 active:scale-95 shadow-2xl shadow-white/10"
                            >
                                Upgrade Account
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                                <AlertCircle className="w-8 h-8 text-red-500" />
                            </div>
                            <h4 className="font-bold text-red-100 text-lg">Benchmark Failed</h4>
                            <p className="text-slate-400 text-xs mt-2 max-w-[300px] leading-relaxed italic">"{result.error}"</p>
                        </>
                    )}
                </div>
            );
        }

        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="h-px bg-white/10 flex-grow" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex-shrink-0">Output Stream</span>
                    <div className="h-px bg-white/10 flex-grow" />
                </div>
                <div className="relative group/content">
                    <div className="text-slate-200 text-[15px] leading-[1.8] font-normal tracking-wide antialiased">
                        {result.output.split('\n').map((line, i) => {
                            if (line.trim() === '') return <div key={i} className="h-4" />;

                            const isCodeBlock = line.startsWith('```');
                            if (isCodeBlock) return null;

                            const isCodeLine = line.startsWith('    ') || line.startsWith('\t');
                            return (
                                <p key={i} className={`${isCodeLine ? 'font-mono text-primary-300 bg-white/5 px-3 py-1 rounded-lg my-2 border border-white/5' : 'mb-4'}`}>
                                    {line}
                                </p>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={`relative group ${isFeatured ? 'md:col-span-2' : ''}`}>
            {isFeatured && !isError && (
                <div className="absolute -top-3 left-8 z-10 px-4 py-1 bg-primary-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-xl shadow-primary-500/40">
                    Priority Benchmark
                </div>
            )}

            <div className={`h-full flex flex-col bg-[#0b1120] border ${isFeatured ? 'border-primary-500/30' : 'border-white/[0.08]'} rounded-[24px] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-black/60`}>
                {/* Header */}
                <div className="px-10 py-8 flex items-center justify-between border-b border-white/[0.05] bg-white/[0.01]">
                    <div className="flex items-center gap-5">
                        <div className={`w-4 h-4 rounded-full ${isError ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)] ripple-green'}`} />
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight leading-none mb-2">{result.model}</h3>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                    {isError ? 'Interrupted' : 'Real-time Feed'}
                                </span>
                                {!isError && <span className="w-1 h-1 rounded-full bg-slate-700" />}
                                {!isError && <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest italic">Optimized</span>}
                            </div>
                        </div>
                    </div>

                    {!isError ? (
                        <div className="text-right">
                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Score</p>
                            <div className="text-3xl font-black text-primary-400 tracking-tighter tabular-nums leading-none">
                                {result.score || 0}
                            </div>
                        </div>
                    ) : (
                        <AlertCircle className="w-6 h-6 text-red-500 opacity-30" />
                    )}
                </div>

                {/* Grid Metrics */}
                <div className="grid grid-cols-3 divide-x divide-white/[0.05] border-b border-white/[0.05]">
                    <div className="py-6 px-8 flex flex-col items-center gap-2">
                        <Timer className="w-4 h-4 text-primary-400 opacity-60" />
                        <span className="text-base font-black text-white">{result.latency_ms}ms</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Latency</span>
                    </div>
                    <div className="py-6 px-8 flex flex-col items-center gap-2">
                        <Hash className="w-4 h-4 text-blue-400 opacity-60" />
                        <span className="text-base font-black text-white">{result.total_tokens || '-'}</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Tokens</span>
                    </div>
                    <div className="py-6 px-8 flex flex-col items-center gap-2">
                        <DollarSign className="w-4 h-4 text-emerald-400 opacity-60" />
                        <span className="text-base font-black text-white">${result.cost_estimate?.toFixed(5) || '0.000'}</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Cost Est.</span>
                    </div>
                </div>

                {/* Content */}
                <div className="p-10 flex-grow overflow-y-auto max-h-[600px] scrollbar-thin">
                    {renderContent()}
                </div>

                {/* Footer */}
                <div className="px-10 py-6 border-t border-white/[0.05] bg-black/20 flex items-center justify-between">
                    <span className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
                        TX_STAMP: {new Date(result.timestamp).toLocaleTimeString()}
                    </span>
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(result.output);
                            alert('Transaction output copied');
                        }}
                        className="text-[10px] font-black text-slate-400 hover:text-primary-400 transition-colors uppercase tracking-[0.2em] border-b border-transparent hover:border-primary-500/50 pb-0.5"
                    >
                        Copy Transcript
                    </button>
                </div>
            </div>
        </div>
    );
};
