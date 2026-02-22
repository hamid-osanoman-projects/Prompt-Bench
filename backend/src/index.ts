import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Orchestrator } from './services/Orchestrator';
import { MockAdapter } from './adapters/MockAdapter';
import { OpenAIAdapter } from './adapters/OpenAIAdapter';
import { GeminiAdapter } from './adapters/GeminiAdapter';
import { ClaudeAdapter } from './adapters/ClaudeAdapter';
import { GroqAdapter } from './adapters/GroqAdapter';
import { PromptEnhancer } from './services/PromptEnhancer';
import { initDb } from './db/schema';
import { Evaluator } from './services/Evaluator';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let db: any;

// Initialize adapters
const adapters: any[] = [];

// Helper to check if key is a real value and not a placeholder
const isRealKey = (key: string | undefined) => {
    return key && key.trim() !== '' && !key.startsWith('your_');
};

// Add real adapters - prioritizing Groq as it has the best free tier performance
if (isRealKey(process.env.GROQ_API_KEY)) {
    adapters.push(new GroqAdapter(process.env.GROQ_API_KEY!, 'llama-3.3-70b-versatile'));
    adapters.push(new GroqAdapter(process.env.GROQ_API_KEY!, 'llama-3.1-8b-instant'));
}

if (isRealKey(process.env.OPENAI_API_KEY)) {
    adapters.push(new OpenAIAdapter(process.env.OPENAI_API_KEY!, 'gpt-4o-mini'));
    adapters.push(new OpenAIAdapter(process.env.OPENAI_API_KEY!, 'gpt-4o'));
}

if (isRealKey(process.env.GEMINI_API_KEY)) {
    adapters.push(new GeminiAdapter(process.env.GEMINI_API_KEY!));
}

if (isRealKey(process.env.CLAUDE_API_KEY)) {
    adapters.push(new ClaudeAdapter(process.env.CLAUDE_API_KEY!, 'claude-3-haiku-20240307'));
    adapters.push(new ClaudeAdapter(process.env.CLAUDE_API_KEY!, 'claude-3-sonnet-20240229'));
}

const orchestrator = new Orchestrator(adapters);
let enhancer: PromptEnhancer | null = null;

if (isRealKey(process.env.GROQ_API_KEY)) {
    enhancer = new PromptEnhancer(process.env.GROQ_API_KEY!);
}

app.post('/api/enhance-prompt', async (req, res) => {
    const { prompt, modelId } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });
    if (!enhancer) return res.status(503).json({ error: 'Enhancer service not available (Groq key missing)' });

    try {
        const result = await enhancer.enhance(prompt, modelId || 'Default');
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/enhancer-models', (req, res) => {
    if (!enhancer) return res.json(['Default']);
    res.json(enhancer.getAvailableModels());
});

app.post('/api/benchmark', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
    }

    try {
        const results = await orchestrator.runBenchmark(prompt);

        // Score results
        const scoredResults = results.map(r => ({
            ...r,
            score: Evaluator.score(r, prompt)
        }));

        // Store in DB
        if (db) {
            const benchmark = await db.run('INSERT INTO benchmarks (prompt) VALUES (?)', [prompt]);
            const benchmarkId = benchmark.lastID;

            for (const result of scoredResults) {
                await db.run(
                    `INSERT INTO results (benchmark_id, model_name, output, latency_ms, input_tokens, output_tokens, error, timestamp, score)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        benchmarkId,
                        result.model,
                        result.output,
                        result.latency_ms,
                        result.input_tokens || null,
                        result.output_tokens || null,
                        result.error || null,
                        result.timestamp,
                        (result as any).score
                    ]
                );
            }
        }

        res.json({ results: scoredResults });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/history', async (req, res) => {
    try {
        if (!db) return res.json([]);
        const history = await db.all(`
      SELECT b.id, b.prompt, b.created_at, COUNT(r.id) as result_count
      FROM benchmarks b
      LEFT JOIN results r ON b.id = r.benchmark_id
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `);
        res.json(history);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/history/:id', async (req, res) => {
    try {
        if (!db) return res.status(404).json({ error: 'DB not initialized' });
        const benchmark = await db.get('SELECT * FROM benchmarks WHERE id = ?', [req.params.id]);
        const results = await db.all('SELECT * FROM results WHERE benchmark_id = ?', [req.params.id]);
        res.json({ ...benchmark, results });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

async function startServer() {
    db = await initDb();
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

startServer();
