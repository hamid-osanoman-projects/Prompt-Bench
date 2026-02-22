import { ModelResult } from '../adapters/BaseAdapter';

export class Evaluator {
    /**
     * Scores a model result based on several heuristics.
     * Basic scoring (length + code validity + rule-based)
     */
    static score(result: ModelResult, prompt: string): number {
        let score = 0;

        // 1. Latency Score (0-30 points)
        // Assuming < 1s is great, > 5s is slow
        if (result.latency_ms > 0) {
            if (result.latency_ms < 1000) score += 30;
            else if (result.latency_ms < 2500) score += 20;
            else if (result.latency_ms < 5000) score += 10;
        }

        // 2. Output Length Consistency (0-20 points)
        // If output is empty, it's a failure
        if (result.output.length > 50) score += 10;
        if (result.output.length > 200) score += 10;
        if (result.output.length === 0) return 0; // Immediate disqualification if error or empty

        // 3. Code Adherence (0-30 points)
        // Check if the prompt asks for code and if the model provides it
        const promptWantsCode = /code|script|function|snippet|write a|program/i.test(prompt);
        const hasCodeBlocks = /```[\s\S]*?```/.test(result.output);

        if (promptWantsCode) {
            if (hasCodeBlocks) score += 30;
        } else {
            // If code wasn't asked for but provided, maybe no bonus
            score += 10;
        }

        // 4. Formatting/Structure (0-20 points)
        // Checks for Markdown usage
        const hasHeadings = /^#+\s/m.test(result.output);
        const hasLists = /^[\s]*[-*+]\s/m.test(result.output) || /^\d+\.\s/m.test(result.output);

        if (hasHeadings) score += 10;
        if (hasLists) score += 10;

        return Math.min(score, 100);
    }
}
