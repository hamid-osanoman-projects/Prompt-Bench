import axios from 'axios';
import { BaseAdapter, ModelResult } from './BaseAdapter';

export class ClaudeAdapter extends BaseAdapter {
    name: string;
    private apiKey: string;
    private modelId: string;

    constructor(apiKey: string, modelId: string = 'claude-3-sonnet-20240229') {
        super();
        this.name = `Claude ${modelId}`;
        this.modelId = modelId;
        this.apiKey = apiKey;
    }

    async run(prompt: string): Promise<ModelResult> {
        const start = Date.now();
        try {
            // Anthropics API call
            const response = await axios.post(
                'https://api.anthropic.com/v1/messages',
                {
                    model: this.modelId,
                    max_tokens: 1024,
                    messages: [{ role: 'user', content: prompt }],
                },
                {
                    headers: {
                        'x-api-key': this.apiKey,
                        'anthropic-version': '2023-06-01',
                        'content-type': 'application/json',
                    },
                }
            );

            const end = Date.now();
            return {
                model: this.name,
                output: response.data.content[0].text,
                latency_ms: end - start,
                input_tokens: response.data.usage.input_tokens,
                output_tokens: response.data.usage.output_tokens,
                total_tokens: response.data.usage.input_tokens + response.data.usage.output_tokens,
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
