import React from 'react';
import { ResultCard } from './ResultCard';
import type { ModelResult } from '../../../backend/src/adapters/BaseAdapter';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy, Clock, Zap, Download } from 'lucide-react';

interface ComparisonDashboardProps {
    results: ModelResult[];
}

export const ComparisonDashboard: React.FC<ComparisonDashboardProps> = ({ results }) => {
    if (results.length === 0) return null;

    const chartData = results.map(r => ({
        name: r.model.split(' ')[0],
        fullName: r.model,
        latency: r.latency_ms,
        tokens: r.total_tokens || 0,
        score: r.score || 0
    }));

    const fastest = [...results].sort((a, b) => a.latency_ms - b.latency_ms)[0];
    const bestScore = [...results].sort((a, b) => (b.score || 0) - (a.score || 0))[0];

    const downloadCSV = () => {
        const headers = ['Model', 'Latency (ms)', 'Score', 'Total Tokens', 'Cost Est', 'Timestamp', 'Output'];
        const data = results.map(r => [
            r.model,
            r.latency_ms,
            r.score || 0,
            r.total_tokens || 0,
            (r.cost_estimate || 0).toFixed(6),
            r.timestamp,
            `"${r.output.replace(/"/g, '""')}"`
        ]);

        const csvContent = [headers, ...data].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `benchmark-results-${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="max-w-7xl mx-auto px-6 pb-24 space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            {/* Header with Export */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black flex items-center gap-2">
                    <BarChart className="w-6 h-6 text-primary-400" />
                    Benchmark Results
                </h2>
                <button
                    onClick={downloadCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 text-sm font-bold transition-all active:scale-95"
                >
                    <Download className="w-4 h-4" />
                    Export CSV
                </button>
            </div>

            {/* Top Insights */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="glass-panel p-6 border-primary-500/20 bg-primary-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-10 h-10 bg-primary-500/20 rounded-lg flex items-center justify-center">
                            <Trophy className="w-6 h-6 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Efficiency MVP</p>
                            <h4 className="font-bold text-primary-100">{bestScore.model}</h4>
                        </div>
                    </div>
                    <div className="text-2xl font-black text-primary-400">{bestScore.score}/100</div>
                </div>

                <div className="glass-panel p-6 border-emerald-500/20 bg-emerald-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                            <Zap className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Speed King</p>
                            <h4 className="font-bold text-emerald-100">{fastest.model}</h4>
                        </div>
                    </div>
                    <div className="text-2xl font-black text-emerald-400">{fastest.latency_ms}ms</div>
                </div>

                <div className="glass-panel p-6 border-blue-500/20 bg-blue-500/5 col-span-1 md:col-span-2">
                    <div className="flex items-center justify-between mb-2">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Clock className="w-3 h-3" /> Latency Comparison (ms)
                            </p>
                        </div>
                    </div>
                    <div className="h-[200px] w-full relative">
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={chartData} layout="vertical" margin={{ left: -20 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" hide />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            return (
                                                <div className="bg-slate-900 border border-white/10 p-2 rounded-lg text-xs shadow-2xl">
                                                    <p className="font-bold">{payload[0].payload.fullName}</p>
                                                    <p className="text-primary-400">{payload[0].value}ms</p>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
                                <Bar dataKey="latency" radius={[0, 4, 4, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.latency === fastest.latency_ms ? '#10b981' : '#38bdf8'}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Grid of Results */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {results.map((result, idx) => (
                    <ResultCard
                        key={idx}
                        result={result}
                        isFeatured={idx < 2}
                    />
                ))}
            </div>
        </div>
    );
};
