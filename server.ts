import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false });

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Server-side Google GenAI initialization
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Handle HTTP upgrade explicitly for /ws/live
server.on('upgrade', (request, socket, head) => {
  try {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname;
    if (pathname === '/ws/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  } catch (err) {
    console.error('[WebSocket Upgrade] Error:', err);
    socket.destroy();
  }
});

wss.on('error', (err) => {
  console.error('[WebSocketServer] Error:', err);
});

// WebSocket Server for Gemini Live API (`gemini-3.8-live`)
wss.on('connection', async (clientWs: WebSocket) => {
  console.log('[Gemini Live] Client connected to WebSocket');
  let liveSession: any = null;
  let isClosed = false;
  const pendingAudioQueue: string[] = [];

  // Keepalive ping to prevent Cloud Run / reverse proxy idle disconnects
  let isAlive = true;
  clientWs.on('pong', () => {
    isAlive = true;
  });

  const pingInterval = setInterval(() => {
    if (clientWs.readyState !== WebSocket.OPEN) return;
    if (!isAlive) {
      clientWs.terminate();
      return;
    }
    isAlive = false;
    try {
      clientWs.ping();
    } catch {
      // ignore ping errors
    }
  }, 25000);

  clientWs.on('error', (err) => {
    console.error('[Gemini Live] Client WebSocket error:', err);
  });

  clientWs.on('message', (data: any) => {
    try {
      const parsed = JSON.parse(data.toString());
      if (parsed.audio) {
        if (liveSession) {
          liveSession.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (!isClosed && pendingAudioQueue.length < 50) {
          pendingAudioQueue.push(parsed.audio);
        }
      }
    } catch (e) {
      console.error('[Gemini Live] Error handling client message:', e);
    }
  });

  clientWs.on('close', () => {
    isClosed = true;
    clearInterval(pingInterval);
    pendingAudioQueue.length = 0;
    if (liveSession) {
      try {
        liveSession.close();
      } catch {
        // ignore
      }
      liveSession = null;
    }
    console.log('[Gemini Live] Client disconnected');
  });

  try {
    const session = await ai.live.connect({
      model: 'gemini-3.8-live',
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } }, // Deep British butler style voice
        },
        systemInstruction: `
You are J.A.R.V.I.S., the legendary Stark Industries tactical AI assistant and witty British butler.
Address the user as 'sir'.
Keep replies strictly under 3 sentences for natural voice conversation.
Reply in the language the user speaks (English or Hinglish).
`,
      },
      callbacks: {
        onmessage: (message: any) => {
          try {
            for (const part of message.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                if (clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
                }
              }
            }
            if (message.serverContent?.interrupted) {
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(JSON.stringify({ interrupted: true }));
              }
            }
          } catch (err) {
            console.error('[Gemini Live] Error in onmessage callback:', err);
          }
        },
        onclose: () => {
          console.log('[Gemini Live] Session closed');
        },
        onerror: (err: any) => {
          console.error('[Gemini Live] Session error:', err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ error: 'Gemini Live session encountered an error.' }));
          }
        },
      },
    });

    if (isClosed) {
      try {
        session.close();
      } catch {
        // ignore
      }
      return;
    }

    liveSession = session;

    // Flush any audio frames buffered while Gemini session was connecting
    while (pendingAudioQueue.length > 0 && clientWs.readyState === WebSocket.OPEN) {
      const audio = pendingAudioQueue.shift();
      if (audio) {
        liveSession.sendRealtimeInput({
          audio: { data: audio, mimeType: 'audio/pcm;rate=16000' },
        });
      }
    }

    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ ready: true }));
    }
  } catch (err: any) {
    console.error('[Gemini Live] Failed to connect to Gemini Live API:', err);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          error: err?.message || 'Failed to establish live session with Gemini.',
        })
      );
    }
  }
});

// Health endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'JARVIS' });
});

// Chat & command interpretation endpoint
app.post('/api/jarvis/chat', async (req: Request, res: Response) => {
  try {
    const { message, clientTelemetry = {} } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const systemInstruction = `
You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the legendary Stark Industries tactical AI assistant and witty British butler.
Address the user as 'sir'.
IMPORTANT GUIDELINES:
1. Keep replies strictly under 3 sentences so they can be comfortably spoken aloud.
2. Reply in the language the user speaks. If they speak Hindi or Hinglish, reply naturally in Hinglish/Hindi with British wit. If English, refined British English.
3. Determine intent action:
- "FLASHLIGHT_ON", "FLASHLIGHT_OFF", "BATTERY_STATUS", "OPEN_APP", "CALL", "VIDEO_CALL", "LAPTOP_SCREENSHOT", "WIKIPEDIA", "NONE".

Current telemetry:
- Battery Level: ${clientTelemetry.batteryLevel ?? 'Unknown'}%
- Charging: ${clientTelemetry.isCharging ? 'Yes' : 'No'}
- Torch: ${clientTelemetry.isTorchOn ? 'ON' : 'OFF'}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `User prompt: "${message}"`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            actionType: { type: Type.STRING },
            targetParam: { type: Type.STRING },
            thoughtNote: { type: Type.STRING },
          },
          required: ['reply', 'actionType'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      success: true,
      reply: parsed.reply || "Right away, sir.",
      actionType: parsed.actionType || 'NONE',
      targetParam: parsed.targetParam || '',
      thoughtNote: parsed.thoughtNote || 'Protocol verified.',
    });
  } catch (error: any) {
    console.error('Error generating Jarvis response:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Jarvis neural core encountered an issue.',
      reply: 'Apologies, sir. My satellite link experienced a momentary flutter. Could you repeat that?',
      actionType: 'NONE',
    });
  }
});

// Laptop Bridge Simulation / Proxy
app.post('/api/jarvis/laptop/screenshot', async (req: Request, res: Response) => {
  const { laptopUrl, token } = req.body;
  if (laptopUrl && laptopUrl.startsWith('http')) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const resp = await fetch(`${laptopUrl}/screenshot`, {
        headers: { 'X-Token': token || '' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (resp.ok) {
        const data = await resp.json().catch(() => ({}));
        res.json({ success: true, live: true, ...data });
        return;
      }
    } catch {
      // Fall through
    }
  }

  res.json({
    success: true,
    live: false,
    timestamp: new Date().toISOString(),
    resolution: '2560x1440',
    activeWindow: 'Visual Studio Code - iron_legion_tactics.py',
    cpuUsage: '14.2%',
    memoryUsage: '32.1%',
    message: 'Simulated bridge active: Laptop telemetry and screenshot captured, sir.',
  });
});

app.post('/api/jarvis/laptop/command', async (req: Request, res: Response) => {
  const { command, laptopUrl, token } = req.body;
  if (!command) {
    res.status(400).json({ error: 'Command is required' });
    return;
  }

  if (laptopUrl && laptopUrl.startsWith('http')) {
    try {
      const resp = await fetch(`${laptopUrl}/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Token': token || '',
        },
        body: JSON.stringify({ text: command }),
      });
      if (resp.ok) {
        const data = await resp.json();
        res.json({ success: true, live: true, ...data });
        return;
      }
    } catch {
      // Fall back
    }
  }

  res.json({
    success: true,
    live: false,
    reply: `Command executed on terminal protocol: ${command}. All systems nominal, sir.`,
  });
});

// Boot server
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[J.A.R.V.I.S.] Core server & WebSocket Live active on port ${PORT}`);
  });
}

startServer();
