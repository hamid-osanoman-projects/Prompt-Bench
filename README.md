# AI PromptBench

**Benchmark, Compare, and Optimize AI Models for Your Projects**

AI PromptBench is a powerful tool designed for developers and researchers to evaluate multiple AI models (OpenAI, Claude, Gemini) simultaneously. Track performance metrics like latency, token usage, cost, and quality scores in a beautiful, premium dashboard.

## 🚀 Features

- **Simultaneous Dispatch**: Send the same prompt to multiple AI models at once.
- **Real-Time Metrics**: Track latency (ms), token consumption, and cost estimates.
- **Automated Scoring**: Rule-based evaluation of model outputs (formatting, code adherence, speed).
- **Comparison Dashboard**: Side-by-side view of model responses with performance charts.
- **History Tracking**: All benchmarks are saved to a local SQLite database for future reference.
- **CSV Export**: Export your benchmark data for external analysis or reporting.
- **Premium UI**: Modern dark-mode interface with glassmorphism and smooth animations.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Lucide React, Recharts, Framer Motion.
- **Backend**: Node.js, Express, TypeScript, SQLite.
- **AI Adapters**: OpenAI SDK, Google Generative AI (@google/generative-ai), Anthropic (via Axios).

## 📥 Installation

### Prerequisites
- Node.js (v18+)
- API Keys for OpenAI, Anthropic (Claude), and Google (Gemini)

### Steps

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd PromptBench
   ```

2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Add your API keys to .env
   npm run dev
   ```

3. **Setup Frontend**:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Open in Browser**:
   Navigate to `http://localhost:5173`

## 🧩 Built-in Adapters

- **OpenAI**: GPT-3.5 Turbo, GPT-4 Turbo.
- **Claude**: Claude 3 Haiku, Claude 3 Sonnet.
- **Gemini**: Gemini 1.5 Flash.
- **Mock**: Built-in mock models for testing without active API keys.

## ⚖️ License
MIT
