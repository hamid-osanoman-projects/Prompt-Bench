import { BaseAdapter, ModelResult } from '../adapters/BaseAdapter';

export class Orchestrator {
    private adapters: BaseAdapter[];

    constructor(adapters: BaseAdapter[]) {
        this.adapters = adapters;
    }

    async runBenchmark(prompt: string): Promise<ModelResult[]> {
        const promises = this.adapters.map(adapter => adapter.run(prompt));
        const results = await Promise.allSettled(promises);

        return results.map((result, index) => {
            if (result.status === 'fulfilled') {
                return result.value;
            } else {
                return {
                    model: this.adapters[index].name,
                    output: '',
                    latency_ms: 0,
                    timestamp: new Date().toISOString(),
                    error: result.reason?.message || 'Unknown error',
                };
            }
        });
    }
}
