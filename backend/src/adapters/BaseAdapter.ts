export interface ModelResult {
    model: string;
    output: string;
    latency_ms: number;
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
    cost_estimate?: number;
    score?: number;
    error?: string | null;
    timestamp: string;
}

export abstract class BaseAdapter {
    abstract name: string;
    abstract run(prompt: string): Promise<ModelResult>;
}
