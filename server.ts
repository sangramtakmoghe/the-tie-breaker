import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import type { DecisionAnalysisResult, DecisionInput, FollowUpEntry } from './src/types/decision.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.');
    (err as Error & { status?: number }).status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      const status =
        typeof (error as { status?: unknown })?.status === 'number'
          ? (error as { status: number }).status
          : undefined;
      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt >= maxRetries) {
        throw error;
      }
      const delayMs = 450 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempt += 1;
    }
  }
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string; code?: string } | null;
  const rawMessage = errObj?.message || 'Unable to reach the analysis service.';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'API key permission error. Please check your key in the Settings > Secrets panel.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment or check your billing tier in Settings > Secrets.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: 'The configured model could not be found. Please try again shortly.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

function safeParseJson<T>(raw: string | undefined): T {
  if (!raw || !raw.trim()) {
    throw new Error('The AI returned an empty response. Please try again.');
  }
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate) as T;
}

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'A crisp, natural 4 to 7 word title summarizing the decision.',
    },
    summary: {
      type: 'string',
      description: 'A neutral 1 to 2 sentence framing of the core trade-off at stake.',
    },
    options: {
      type: 'array',
      description: 'The distinct options being compared (2 to 5 options).',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Short slug id like opt_a, opt_b.' },
          label: { type: 'string', description: 'Concise option name (2 to 6 words).' },
          summary: { type: 'string', description: 'One concise sentence explaining what this option means.' },
        },
        required: ['id', 'label', 'summary'],
      },
    },
    prosCons: {
      type: 'array',
      description: 'Pros and cons for every option in options.',
      items: {
        type: 'object',
        properties: {
          optionId: { type: 'string', description: 'Matches an option id from options.' },
          pros: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                point: { type: 'string', description: 'Sharp 4 to 9 word headline.' },
                detail: { type: 'string', description: 'Practical 1 sentence explanation.' },
                impact: { type: 'string', enum: ['low', 'medium', 'high'] },
              },
              required: ['id', 'point', 'detail', 'impact'],
            },
          },
          cons: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                point: { type: 'string', description: 'Sharp 4 to 9 word headline.' },
                detail: { type: 'string', description: 'Practical 1 sentence explanation.' },
                impact: { type: 'string', enum: ['low', 'medium', 'high'] },
              },
              required: ['id', 'point', 'detail', 'impact'],
            },
          },
        },
        required: ['optionId', 'pros', 'cons'],
      },
    },
    comparison: {
      type: 'object',
      properties: {
        criteria: {
          type: 'array',
          description: '5 to 7 meaningful decision criteria covering user priorities plus essential hidden trade-offs.',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string', description: 'Short criterion name (2 to 4 words).' },
              weight: { type: 'integer', description: 'Suggested importance weight from 1 (minor) to 5 (critical).' },
              cells: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    optionId: { type: 'string', description: 'Matches an option id from options.' },
                    score: { type: 'integer', description: 'Relative rating from 1 (weak) to 5 (strong).' },
                    assessment: { type: 'string', description: 'Crisp 1 sentence factual assessment (no fluff).' },
                  },
                  required: ['optionId', 'score', 'assessment'],
                },
              },
            },
            required: ['id', 'name', 'weight', 'cells'],
          },
        },
      },
      required: ['criteria'],
    },
    swot: {
      type: 'array',
      description: 'Complete SWOT analysis for every option in options.',
      items: {
        type: 'object',
        properties: {
          optionId: { type: 'string', description: 'Matches an option id from options.' },
          strengths: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                point: { type: 'string' },
                detail: { type: 'string' },
              },
              required: ['point', 'detail'],
            },
          },
          weaknesses: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                point: { type: 'string' },
                detail: { type: 'string' },
              },
              required: ['point', 'detail'],
            },
          },
          opportunities: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                point: { type: 'string' },
                detail: { type: 'string' },
              },
              required: ['point', 'detail'],
            },
          },
          threats: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                point: { type: 'string' },
                detail: { type: 'string' },
              },
              required: ['point', 'detail'],
            },
          },
        },
        required: ['optionId', 'strengths', 'weaknesses', 'opportunities', 'threats'],
      },
    },
    verdict: {
      type: 'object',
      properties: {
        leadingOptionId: { type: 'string', description: 'Matches the recommended option id from options.' },
        leadingOptionLabel: { type: 'string', description: 'Label of the recommended option.' },
        headline: { type: 'string', description: 'Crisp one-sentence recommendation headline.' },
        rationale: { type: 'string', description: 'Clear 2 to 3 sentence explanation grounded in the trade-offs.' },
        whenToChooseAlternative: {
          type: 'string',
          description: 'Concrete condition or priority shift under which another option becomes better.',
        },
        keyBlindSpot: {
          type: 'string',
          description: 'The single most important assumption or unknown to verify before committing.',
        },
        nextStep: {
          type: 'string',
          description: 'One small, concrete reversible test or action the user can take within 48 hours.',
        },
      },
      required: [
        'leadingOptionId',
        'leadingOptionLabel',
        'headline',
        'rationale',
        'whenToChooseAlternative',
        'keyBlindSpot',
        'nextStep',
      ],
    },
  },
  required: ['title', 'summary', 'options', 'prosCons', 'comparison', 'swot', 'verdict'],
};

const FOLLOWUP_SCHEMA = {
  type: 'object',
  properties: {
    answer: {
      type: 'string',
      description: 'Direct, thoughtful 2 to 4 sentence answer grounded in the specific options and constraints.',
    },
    keyTakeaway: {
      type: 'string',
      description: 'One crisp sentence summarizing the deciding insight.',
    },
    shiftsBalanceToward: {
      type: 'string',
      nullable: true,
      description: 'Option label if this reframing clearly favors one option, otherwise null.',
    },
    suggestedQuestions: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 sharp follow-up questions the user might ask next.',
    },
  },
  required: ['answer', 'keyTakeaway', 'shiftsBalanceToward', 'suggestedQuestions'],
};

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/decisions/analyze', async (req, res) => {
  try {
    const body = req.body as Partial<DecisionInput>;
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!question || question.length < 5) {
      res.status(400).json({ error: 'Please describe the decision you want to make (at least 5 characters).' });
      return;
    }

    const context = typeof body.context === 'string' ? body.context.trim().slice(0, 2000) : '';
    const cleanedOptions = Array.isArray(body.options)
      ? body.options
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim().slice(0, 120))
          .filter(Boolean)
          .slice(0, 5)
      : [];

    const priorities = Array.isArray(body.priorities)
      ? body.priorities
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 8)
      : [];

    const optionsPrompt =
      cleanedOptions.length >= 2
        ? `User-specified options:\n${cleanedOptions.map((o, idx) => `${idx + 1}. ${o}`).join('\n')}`
        : cleanedOptions.length === 1
          ? `The user listed one option: "${cleanedOptions[0]}". Contrast it directly against the natural alternative (e.g. status quo / declining / waiting).`
          : 'No explicit options were listed. Derive 2 clear, distinct, realistic options (for a yes/no dilemma, compare doing it vs. holding off/status quo).';

    const prioritiesPrompt =
      priorities.length > 0
        ? `Priorities emphasized by the user (give these higher weight in the comparison table): ${priorities.join(', ')}.`
        : 'Choose 5 to 6 practical, non-overlapping comparison criteria tailored to this exact decision.';

    const prompt = [
      `Decision question: ${question}`,
      context ? `Additional context and constraints: ${context}` : '',
      optionsPrompt,
      prioritiesPrompt,
      'Provide a thorough, balanced, realistic analysis across all three frameworks: Pros & Cons (4 strong pros and 4 candid cons per option), a Comparison Table (5 to 7 criteria with calibrated 1-5 scores), and a SWOT Analysis (3 crisp, specific items per quadrant per option). Keep wording concrete, human, and free of corporate filler.',
      'Ensure optionId values match exactly across options, prosCons, comparison.criteria[].cells, swot, and verdict.leadingOptionId.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const ai = getAiClient();
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction:
          'You are The Tie Breaker, a calm, candid, analytical decision advisor. Never flatter or hedge vaguely. Surface real second-order consequences, hidden costs, reversibility, and opportunity costs. Make every bullet sharp, concrete, and directly tied to the user’s dilemma.',
        generation_config: { thinking_level: 'medium' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
        store: false,
      }),
    );

    const parsed = safeParseJson<DecisionAnalysisResult>(interaction.output_text);

    if (!parsed.options || parsed.options.length < 2) {
      throw new Error('Analysis did not return enough distinct options to compare. Please try again.');
    }

    res.json(parsed);
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/decisions/followup', async (req, res) => {
  try {
    const body = req.body as {
      input?: DecisionInput;
      analysis?: DecisionAnalysisResult;
      history?: FollowUpEntry[];
      question?: string;
    };

    const userQuestion = typeof body.question === 'string' ? body.question.trim().slice(0, 800) : '';
    if (!userQuestion) {
      res.status(400).json({ error: 'Please enter a follow-up question.' });
      return;
    }
    if (!body.analysis || !body.input) {
      res.status(400).json({ error: 'Decision context is missing.' });
      return;
    }

    const recentHistory = Array.isArray(body.history) ? body.history.slice(-4) : [];
    const optionsSummary = body.analysis.options
      .map((o) => `- ${o.label}: ${o.summary}`)
      .join('\n');

    const criteriaSummary = body.analysis.comparison.criteria
      .map(
        (c) =>
          `- ${c.name} (weight ${c.weight}/5): ${c.cells
            .map((cell) => {
              const label = body.analysis?.options.find((o) => o.id === cell.optionId)?.label ?? cell.optionId;
              return `${label} ${cell.score}/5`;
            })
            .join(', ')}`,
      )
      .join('\n');

    const historyText =
      recentHistory.length > 0
        ? `\nPrevious follow-up turns:\n${recentHistory
            .map((h) => `User: ${h.question}\nAdvisor: ${h.answer}`)
            .join('\n\n')}`
        : '';

    const prompt = [
      `Original decision: ${body.input.question}`,
      body.input.context ? `Context: ${body.input.context}` : '',
      `Options:\n${optionsSummary}`,
      `Current comparison snapshot:\n${criteriaSummary}`,
      `Current leading verdict: ${body.analysis.verdict.leadingOptionLabel} — ${body.analysis.verdict.headline}`,
      historyText,
      `New follow-up question: ${userQuestion}`,
      'Answer directly and candidly. If the new angle changes which option should win, explicitly say so.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const ai = getAiClient();
    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction:
          'You are The Tie Breaker advisor helping a user stress-test a decision. Be concise, incisive, and willing to play devil’s advocate. Ground every point in the specific trade-offs of their options.',
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FOLLOWUP_SCHEMA,
        },
        store: false,
      }),
    );

    const parsed = safeParseJson<{
      answer: string;
      keyTakeaway: string;
      shiftsBalanceToward: string | null;
      suggestedQuestions: string[];
    }>(interaction.output_text);

    res.json(parsed);
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Tie Breaker running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
