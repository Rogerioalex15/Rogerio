import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// Lazy-loaded Google GenAI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined. Please configure it in your Secrets panel.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// AI Nail Suggestion Endpoint
app.post('/api/gemini/suggest-nail', async (req, res) => {
  try {
    const { occasion, style, skinTone, habits, favoriteColors } = req.body;

    const systemPrompt = `Você é uma nail designer e estilista de unhas ultra-luxuosa da esmalteria premium "Studio Larissa".
Seu tom é extremamente acolhedor, refinado, especialista e elegante (focado no universo feminino premium).
Você deve recomendar o melhor design de unhas baseado nas preferências da cliente.

Sua recomendação DEVE usar os seguintes códigos de serviços reais do Studio Larissa onde apropriado:
- 'man_simp' (Manicure Simples)
- 'ped_simp' (Pedicure Completo)
- 'al_gel' (Alongamento em Gel)
- 'fib_vidro' (Alongamento Fibra de Vidros)
- 'blindagem' (Blindagem de Unhas)
- 'ban_gel' (Banho de Gel)
- 'nail_art' (Nail Art Personalizada)
- 'spa_pes' (Spa dos Pés Premium)

Retorne EXCLUSIVAMENTE um objeto JSON com as seguintes chaves:
- 'serviceName': Nome do serviço principal recomendado.
- 'serviceId': ID do serviço correspondente (ex: 'al_gel', 'fib_vidro', 'blindagem', 'man_simp', etc.).
- 'shape': Formato de unha sugerido (Quadrada, Redonda, Amendoada, Stiletto, Bailarina, etc.) e porque combina com as mãos dela.
- 'colorPalette': Um array contendo de 3 a 5 cores sofisticadas recomendadas (ex: ["Bege Nude Premium", "Rosa Quartzo", "Branco Off-white", "Fios de Ouro"]).
- 'nailArtIdea': Ideia detalhada e elegante de decoração (incluindo pedrarias, glitter, etc).
- 'maintenanceTip': Como cuidar e quando voltar para manutenção.
- 'stylistMessage': Uma saudação personalizada e elegante justificando a recomendação de forma luxuosa.

Por favor, garanta que a resposta seja um objeto JSON válido.`;

    const userPrompt = `Recomende unhas de luxo para a cliente com os seguintes dados:
- Ocasião principal: ${occasion || 'Dia a dia'}
- Estilo pessoal: ${style || 'Elegante/Clássico'}
- Tom de Pele / Subtom: ${skinTone || 'Neutro'}
- Hábitos ou Trabalho diário: ${habits || 'Digita bastante / Escritório'}
- Cores que ela gostaria de incluir ou que gosta: ${favoriteColors || 'Tons nude e rosa claro com dourado'}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['serviceName', 'serviceId', 'shape', 'colorPalette', 'nailArtIdea', 'maintenanceTip', 'stylistMessage'],
          properties: {
            serviceName: { type: Type.STRING },
            serviceId: { type: Type.STRING },
            shape: { type: Type.STRING },
            colorPalette: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            nailArtIdea: { type: Type.STRING },
            maintenanceTip: { type: Type.STRING },
            stylistMessage: { type: Type.STRING },
          },
        },
      },
    });

    const textOffset = response.text || '{}';
    res.json(JSON.parse(textOffset.trim()));
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      error: 'Falha ao processar sugestão da Inteligência Artificial.',
      details: error.message || error,
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Setup Vite Dev server or production static serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Studio Larissa] Server listening on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
