import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, Wand2, Copy, Check, ArrowRight, Zap, RefreshCw, BarChart3 } from 'lucide-react';

interface PromptEvaluation {
    total_score: number;
    breakdown: {
        clarity: number;
        context_completeness: number;
        constraints: number;
        output_specificity: number;
    };
    summary: string;
    top_issues: string[];
}

export const PromptEnhancerView: React.FC = () => {
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [evaluation, setEvaluation] = useState<PromptEvaluation | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedModel, setSelectedModel] = useState('Default');
    const [models, setModels] = useState<string[]>(['Default']);
    const [isCopied, setIsCopied] = useState(false);

    useEffect(() => {
        const fetchModels = async () => {
            try {
                const response = await axios.get('http://localhost:3001/api/enhancer-models');
                setModels(response.data);
            } catch (error) {
                console.error('Failed to fetch models', error);
            }
        };
        fetchModels();
    }, []);

    const handleEnhance = async () => {
        if (!input.trim()) return;
        setIsLoading(true);
        setEvaluation(null);
        try {
            const response = await axios.post('http://localhost:3001/api/enhance-prompt', {
                prompt: input,
                modelId: selectedModel
            });
            setOutput(response.data.enhanced);
            setEvaluation(response.data.evaluation);
        } catch (error) {
            console.error('Enhancement failed', error);
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(output);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const ScoreBar = ({ label, score }: { label: string, score: number }) => (
        <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <span>{label}</span>
                <span className={score > 20 ? 'text-emerald-400' : score > 12 ? 'text-amber-400' : 'text-red-400'}>
                    {score}/25
                </span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div
                    className={`h-full transition-all duration-1000 ${score > 20 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' :
                            score > 12 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]' :
                                'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]'
                        }`}
                    style={{ width: `${(score / 25) * 100}%` }}
                />
            </div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto px-6 py-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-black uppercase tracking-widest mb-4">
                    <Sparkles className="w-3 h-3" />
                    AI-Powered Optimization
                </div>
                <h2 className="text-4xl font-black text-white tracking-tight mb-4">
                    AI <span className="text-primary-400">Prompt Enhancer</span>
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
                    Transform your rough ideas into highly optimized, model-specific instructions and evaluate their quality using our advanced engineering engine.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Input Section */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <div className="flex items-center justify-between px-2">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <Zap className="w-3 h-3" />
                            Draft Prompt
                        </label>
                        <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="bg-slate-900 border border-white/10 rounded-lg text-xs font-bold text-slate-300 px-3 py-1.5 focus:outline-none focus:border-primary-500 transition-colors"
                        >
                            {models.map(m => (
                                <option key={m} value={m}>{m} Optimization</option>
                            ))}
                        </select>
                    </div>

                    <div className="glass-panel flex-grow relative group min-h-[400px]">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your rough prompt idea here... (e.g., 'write a react button')"
                            className="w-full h-full bg-transparent p-6 text-slate-200 placeholder:text-slate-600 focus:outline-none resize-none font-medium leading-relaxed"
                        />
                        <div className="absolute bottom-4 right-4 flex items-center gap-2">
                            <button
                                onClick={() => setInput('')}
                                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-500 transition-colors"
                                title="Clear"
                            >
                                <RefreshCw className="w-4 h-4" />
                            </button>
                            <button
                                onClick={handleEnhance}
                                disabled={isLoading || !input.trim()}
                                className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-black transition-all shadow-xl shadow-primary-500/20 active:scale-95"
                            >
                                {isLoading ? (
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Wand2 className="w-4 h-4" />
                                )}
                                Optimize
                            </button>
                        </div>
                    </div>
                </div>

                {/* Output & Evaluation Section */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                        {/* Enhanced Result Box */}
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between px-2 h-7">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Check className="w-3 h-3 text-emerald-500" />
                                    Enhanced Result
                                </label>
                                {output && (
                                    <button
                                        onClick={copyToClipboard}
                                        className="flex items-center gap-2 text-[10px] font-black text-primary-400 uppercase tracking-widest hover:text-white transition-colors"
                                    >
                                        {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                        {isCopied ? 'Copied' : 'Copy'}
                                    </button>
                                )}
                            </div>

                            <div className={`glass-panel flex-grow bg-primary-500/[0.02] border-primary-500/10 relative overflow-hidden min-h-[400px] ${isLoading ? 'animate-pulse' : ''}`}>
                                {output ? (
                                    <div className="p-6 h-full overflow-y-auto whitespace-pre-wrap text-slate-200 font-mono text-sm leading-relaxed">
                                        {output}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-600 italic">
                                        <ArrowRight className="w-8 h-8 mb-4 opacity-20" />
                                        <p>Result will appear here...</p>
                                    </div>
                                )}

                                {isLoading && (
                                    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="flex gap-1">
                                                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                            </div>
                                            <span className="text-xs font-black text-primary-400 uppercase tracking-[0.2em]">Engineering...</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Evaluation Card */}
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center px-2 h-7">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <BarChart3 className="w-3 h-3 text-blue-400" />
                                    Quality Score
                                </label>
                            </div>

                            <div className={`glass-panel flex-grow bg-blue-500/[0.02] border-blue-500/10 p-8 flex flex-col ${!evaluation && !isLoading ? 'opacity-40 grayscale' : ''}`}>
                                {evaluation ? (
                                    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-5xl font-black text-white leading-none tracking-tighter tabular-nums mb-1">
                                                    {evaluation.total_score}<span className="text-xl text-slate-600">/100</span>
                                                </div>
                                                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Composite Quality Index</p>
                                            </div>
                                            <div className={`px-4 py-2 rounded-xl border font-black text-xs uppercase tracking-widest ${evaluation.total_score >= 85 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                                    evaluation.total_score >= 60 ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                                        'bg-red-500/10 border-red-500/20 text-red-400'
                                                }`}>
                                                {evaluation.total_score >= 85 ? 'Production Ready' : evaluation.total_score >= 60 ? 'Needs Refining' : 'Vague Prompt'}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <ScoreBar label="Clarity" score={evaluation.breakdown.clarity} />
                                            <ScoreBar label="Context" score={evaluation.breakdown.context_completeness} />
                                            <ScoreBar label="Constraints" score={evaluation.breakdown.constraints} />
                                            <ScoreBar label="Specificity" score={evaluation.breakdown.output_specificity} />
                                        </div>

                                        <div className="pt-4 border-t border-white/5 space-y-4">
                                            <div>
                                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Expert Feedback</span>
                                                <p className="text-xs text-slate-300 leading-relaxed font-semibold">"{evaluation.summary}"</p>
                                            </div>

                                            {evaluation.top_issues.length > 0 && (
                                                <div>
                                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2 text-red-400/80">Critical Fixes Needed</span>
                                                    <div className="space-y-2">
                                                        {evaluation.top_issues.map((issue, i) => (
                                                            <div key={i} className="flex items-center gap-2 text-[11px] text-slate-400">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-red-500/40" />
                                                                {issue}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-600 text-center px-4">
                                        <div className="w-16 h-16 rounded-3xl border-2 border-dashed border-white/5 flex items-center justify-center mb-4">
                                            <BarChart3 className="w-8 h-8 opacity-10" />
                                        </div>
                                        <p className="text-sm font-medium leading-relaxed opacity-50">Optimize your prompt to see a detailed quality evaluation and strategic breakdown.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Guide Card */}
            <div className="mt-12 glass-panel p-8 md:p-12 border-white/5 bg-gradient-to-br from-white/[0.01] to-transparent">
                <h3 className="text-xl font-bold text-white mb-6">How it works</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { title: 'Grammar Refinement', desc: 'Fixes rough phrasing, spelling errors, and improves sentence structure for maximum clarity.' },
                        { title: 'Context Injection', desc: 'Automatically adds personas, constraints, and instructions based on the selected AI model.' },
                        { title: 'Output Formatting', desc: 'Structures the request to ensure the AI produces cleaner code, lists, or technical responses.' }
                    ].map((step, i) => (
                        <div key={i} className="space-y-3">
                            <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-primary-400 font-bold">
                                {i + 1}
                            </div>
                            <h4 className="font-bold text-slate-200">{step.title}</h4>
                            <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
