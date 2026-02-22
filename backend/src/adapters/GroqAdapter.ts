import axios from 'axios';
import { BaseAdapter, ModelResult } from './BaseAdapter';

export class GroqAdapter extends BaseAdapter {
    name: string;
    private apiKey: string;
    private modelId: string;

    constructor(apiKey: string, modelId: string = 'llama3-8b-8192') {
        super();
        this.name = `Groq ${modelId}`;
        this.modelId = modelId;
        this.apiKey = apiKey;
    }

    async run(prompt: string): Promise<ModelResult> {
        const start = Date.now();
        try {
            const response = await axios.post(
                'https://api.groq.com/openai/v1/chat/completions',
                {
                    model: this.modelId,
                    messages: [{ role: 'user', content: prompt }],
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                    },
                }
            );

            const end = Date.now();
            return {
                model: this.name,
                output: response.data.choices[0].message.content || '',
                latency_ms: end - start,
                input_tokens: response.data.usage?.prompt_tokens,
                output_tokens: response.data.usage?.completion_tokens,
                total_tokens: response.data.usage?.total_tokens,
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
                error: error.response?.data?.error?.message || error.message,
            };
        }
    }
}
