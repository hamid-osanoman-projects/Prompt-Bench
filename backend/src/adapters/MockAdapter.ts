import { BaseAdapter, ModelResult } from './BaseAdapter';

export class MockAdapter extends BaseAdapter {
    name: string;
    private delay: number;

    constructor(name: string, delay: number = 1000) {
        super();
        this.name = name;
        this.delay = delay;
    }

    async run(prompt: string): Promise<ModelResult> {
        const start = Date.now();
        await new Promise(resolve => setTimeout(resolve, this.delay + Math.random() * 500));
        const end = Date.now();

        return {
            model: this.name,
            output: `This is a mock response from ${this.name} for prompt: "${prompt}"`,
            latency_ms: end - start,
            input_tokens: prompt.length / 4,
            output_tokens: 20,
            total_tokens: (prompt.length / 4) + 20,
            timestamp: new Date().toISOString(),
            error: null,
        };
    }
}
