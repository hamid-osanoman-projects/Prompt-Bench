import fs from 'fs';
import path from 'path';
import { GroqAdapter } from '../adapters/GroqAdapter';

interface ModelTemplate {
    style: string;
    instructions: string;
    format: string;
    max_tokens: number;
}

interface TemplateMap {
    [key: string]: ModelTemplate;
}

interface PromptEvaluation {
    total_score: number;
    breakdown: {
        clarity: number;
        context_completeness: number;
        constraints: number;
        output_specificity: number;
    };
    summary: string;
    top_issues: string[];
}

interface EnhancedResult {
    enhanced: string;
    evaluation: PromptEvaluation;
}

export class PromptEnhancer {
    private templates: TemplateMap;
    private groq: GroqAdapter;

    constructor(groqApiKey: string) {
        const templatePath = path.join(__dirname, '../data/modelTemplates.json');
        this.templates = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
        // Use a fast model for enhancement
        this.groq = new GroqAdapter(groqApiKey, 'llama-3.1-8b-instant');
    }

    async enhance(prompt: string, targetModelId: string): Promise<EnhancedResult> {
        // Step 1: Grammar & Clarity Correction
        const grammarPrompt = `Correct the grammar, spelling, and clarity of the following user prompt while keeping its original meaning. Only return the corrected text: "${prompt}"`;
        const grammarResult = await this.groq.run(grammarPrompt);
        const correctedPrompt = grammarResult.output || prompt;

        // Step 2: Structural Enhancement
        const enhancementPrompt = `Transform the following rough instructions into a professional, structured, and clear AI prompt. Use markdown. Only return the enhanced prompt: "${correctedPrompt}"`;
        const enhancementResult = await this.groq.run(enhancementPrompt);
        const enhancedPrompt = enhancementResult.output || correctedPrompt;

        // Step 3: Model-Specific Adaptation
        const finalPrompt = this.applyTemplate(enhancedPrompt, targetModelId);

        // Step 4: Evaluate the final prompt
        const evaluation = await this.evaluate(finalPrompt);

        return {
            enhanced: finalPrompt,
            evaluation
        };
    }

    private async evaluate(promptText: string): Promise<PromptEvaluation> {
        const evalPrompt = `
You are an expert prompt engineer and AI evaluator.

Evaluate the following prompt and score its quality.

Scoring rules:
- Clarity (0–25): Is the task clearly defined and easy to understand?
- Context Completeness (0–25): Is sufficient background, purpose, and environment provided?
- Constraints (0–25): Are rules, limitations, format, or requirements clearly stated?
- Output Specificity (0–25): Is the expected output clearly defined (format, depth, type)?

Strict rules:
- Be objective and consistent
- Do NOT inflate scores
- A vague prompt should score below 50 total
- Only give high scores if the prompt is genuinely strong

Return ONLY valid JSON in the following format:

{
  "total_score": number,
  "breakdown": {
    "clarity": number,
    "context_completeness": number,
    "constraints": number,
    "output_specificity": number
  },
  "summary": "One short sentence explaining the score",
  "top_issues": [
    "Issue 1",
    "Issue 2"
  ]
}

Prompt to evaluate:
"""
${promptText}
"""
`;

        try {
            const result = await this.groq.run(evalPrompt);
            // Extract JSON from output (in case model includes wrappers)
            const jsonMatch = result.output.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('Failed to parse evaluation JSON');
        } catch (error) {
            console.error('Evaluation failed:', error);
            return {
                total_score: 0,
                breakdown: { clarity: 0, context_completeness: 0, constraints: 0, output_specificity: 0 },
                summary: "Evaluation unavailable",
                top_issues: ["Service timeout or parsing error"]
            };
        }
    }

    private applyTemplate(prompt: string, modelId: string): string {
        const template = this.templates[modelId] || this.templates['Default'];

        return `
# System Role
You are an ${template.style}.

# Context & Instructions
${template.instructions}

# Requested Task
${prompt}

# Required Output Format
${template.format}

# Constraints
Keep output within ${template.max_tokens} tokens.
`.trim();
    }

    getAvailableModels(): string[] {
        return Object.keys(this.templates);
    }
}
