import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const app = express();
app.use(express.json());

const PORT = 3000;

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment variables.');
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', hasApiKey: !!process.env.GEMINI_API_KEY });
});

// Chess Move Generation SSE Endpoint
app.post('/api/chess/move', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const { fen, history = [], legalMoves = [], turn, player, model = 'gemini-3.6-flash', retryContext } = req.body;

  if (!fen || !legalMoves || !player) {
    res.write(`data: ${JSON.stringify({ error: 'Invalid parameters provided' })}\n\n`);
    res.end();
    return;
  }

  try {
    const ai = getGeminiClient();

    const selectedModel = model === 'gemini-3.1-flash-lite' ? 'gemini-3.1-flash-lite' : 'gemini-3.6-flash';

    const systemInstruction = `You are playing a game of chess as ${player.name} (${turn === 'w' ? 'White' : 'Black'}).
Persona & Playing Style: ${player.systemPrompt || player.persona || 'Competitive chess grandmaster'}

CRITICAL RULES:
1. You MUST pick EXACTLY ONE legal move from the LEGAL MOVES list provided in the prompt.
2. Output ONLY a JSON object matching the schema with "move" and "reasoning".
3. "move": Must be a valid SAN (Standard Algebraic Notation, e.g., "e4", "Nf3", "O-O", "Qxd5") or UCI string (e.g., "e2e4", "g1f3") from or equivalent to one of the legal moves.
4. "reasoning": 2 to 4 sentences in your unique persona explaining your move, board evaluation, and tactical masterplan. Keep it lively and engaging.`;

    const recentHistoryText = history.length > 0 ? history.slice(-4).join(', ') : 'Game start (Move 1)';
    const prompt = `CURRENT CHESS POSITION:
- Board FEN: ${fen}
- Player Turn: ${turn === 'w' ? 'White' : 'Black'} (${player.name})
- Recent Move History: ${recentHistoryText}
${retryContext ? `\n⚠️ PREVIOUS ATTEMPT ERROR: ${retryContext}\nPlease pick a strictly valid move from the legal move list below!` : ''}

LEGAL MOVES AVAILABLE FOR ${turn === 'w' ? 'WHITE' : 'BLACK'} (${legalMoves.length} total):
${JSON.stringify(legalMoves)}

Select your next move now.`;

    const responseStream = await ai.models.generateContentStream({
      model: selectedModel,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: player.temperature || 0.7,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            move: {
              type: Type.STRING,
              description: 'The chosen chess move from the legal move list in SAN or UCI format',
            },
            reasoning: {
              type: Type.STRING,
              description: '2 to 4 sentences of tactical reasoning and in-character commentary',
            },
          },
          required: ['move', 'reasoning'],
        },
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ chunk: chunk.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    console.error('Error generating move via Gemini:', err);
    const errorMessage = err instanceof Error ? err.message : String(err);
    const isRateLimit = errorMessage.includes('429') || errorMessage.toLowerCase().includes('quota') || errorMessage.toLowerCase().includes('rate limit') || errorMessage.toLowerCase().includes('resource_exhausted');

    let retryDelaySeconds = 15;
    if (isRateLimit) {
      const retryMatch = errorMessage.match(/retry in ([0-9.]+)s/i) || errorMessage.match(/"retryDelay":\s*"([0-9.]+)s"/i);
      if (retryMatch && retryMatch[1]) {
        const parsed = Math.ceil(parseFloat(retryMatch[1]));
        if (!isNaN(parsed) && parsed > 0) {
          retryDelaySeconds = parsed + 1;
        }
      }
    }

    res.write(
      `data: ${JSON.stringify({
        error: errorMessage,
        isRateLimit,
        retryDelaySeconds,
      })}\n\n`
    );
    res.end();
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chaturanga server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;

