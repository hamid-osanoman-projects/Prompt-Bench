import { GoogleGenerativeAI } from '@google/generative-ai';
import { BaseAdapter, ModelResult } from './BaseAdapter';

export class GeminiAdapter extends BaseAdapter {
    name: string;
    private client: GoogleGenerativeAI;
    private modelId: string;

    constructor(apiKey: string, modelId: string = 'gemini-1.5-flash') {
        super();
        this.name = `Gemini Flash`;
        this.modelId = modelId;
        this.client = new GoogleGenerativeAI(apiKey);
    }

    async run(prompt: string): Promise<ModelResult> {
        const start = Date.now();
        try {
            const model = this.client.getGenerativeModel({ model: this.modelId });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const end = Date.now();
            // Gemini JS SDK doesn't directly expose token count in the same way as OpenAI yet without another call
            // For MVP, we'll estimate or leave as undefined if not easily available
            return {
                model: this.name,
                output: text,
                latency_ms: end - start,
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
