import React from 'react';
import { History as HistoryIcon, ArrowRight, Calendar } from 'lucide-react';

interface HistoryItem {
    id: number;
    prompt: string;
    created_at: string;
    result_count: number;
}

interface HistorySidebarProps {
    items: HistoryItem[];
    onSelectItem: (id: number) => void;
    isOpen: boolean;
    onToggle: () => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ items, onSelectItem, isOpen, onToggle }) => {
    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-40 md:hidden"
                    onClick={onToggle}
                />
            )}

            <aside className={`fixed top-0 right-0 h-screen w-80 bg-slate-900 border-l border-white/10 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    <div className="p-6 border-b border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <HistoryIcon className="w-5 h-5 text-primary-400" />
                            <h2 className="font-bold text-slate-100">Benchmark History</h2>
                        </div>
                        <button
                            onClick={onToggle}
                            className="text-slate-500 hover:text-white transition-colors"
                        >
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-grow overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {items.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <p className="text-sm">No benchmarks recorded yet.</p>
                            </div>
                        ) : (
                            items.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => onSelectItem(item.id)}
                                    className="w-full text-left p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/5 hover:border-white/10 transition-all group"
                                >
                                    <p className="text-sm font-medium text-slate-200 line-clamp-2 mb-3 group-hover:text-primary-400 transition-colors">
                                        {item.prompt}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </div>
                                        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold">
                                            {item.result_count} Models
                                        </span>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
};
