import OpenAI from 'openai';
import { BaseAdapter, ModelResult } from './BaseAdapter';

export class OpenAIAdapter extends BaseAdapter {
    name: string;
    private client: OpenAI;
    private modelId: string;

    constructor(apiKey: string, modelId: string = 'gpt-3.5-turbo') {
        super();
        this.name = `OpenAI ${modelId}`;
        this.modelId = modelId;
        this.client = new OpenAI({ apiKey });
    }

    async run(prompt: string): Promise<ModelResult> {
        const start = Date.now();
        try {
            const response = await this.client.chat.completions.create({
                model: this.modelId,
                messages: [{ role: 'user', content: prompt }],
            });

            const end = Date.now();
            return {
                model: this.name,
                output: response.choices[0].message.content || '',
                latency_ms: end - start,
                input_tokens: response.usage?.prompt_tokens,
                output_tokens: response.usage?.completion_tokens,
                total_tokens: response.usage?.total_tokens,
                timestamp: new Date().toISOString(),
                error: null,
            };
        } catch (error: any) {
            const end = Date.now();
            return {
                model: this.name,
                output: '',
                latency_ms: end - start,
                timestamp: new Date().toISOString(),
                error: error.message,
            };
        }
    }
}
