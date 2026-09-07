import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// Load Firebase API Key for server-side ID Token verification
let firebaseApiKey = "";
try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const configData = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    firebaseApiKey = configData.apiKey;
  }
} catch (err) {
  console.error("Failed to load firebase-applet-config.json in server.ts", err);
}

// Authentication Middleware using Firebase Auth REST API (lightweight ID Token verification)
const authenticateUser = async (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Falta o cabeçalho de autorização ou token inválido." });
  }
  const idToken = authHeader.split(" ")[1];
  
  if (!firebaseApiKey) {
    console.error("Firebase API key not loaded in server.");
    return res.status(500).json({ error: "Erro de configuração de segurança do servidor." });
  }

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken })
      }
    );

    if (!response.ok) {
      const errData = await response.json();
      console.error("Firebase ID Token verification failed:", errData);
      return res.status(401).json({ error: "Sessão inválida ou expirada. Por favor, faça login novamente." });
    }

    const data: any = await response.json();
    const user = data.users?.[0];
    if (!user) {
      return res.status(401).json({ error: "Usuário não encontrado para esta sessão." });
    }

    req.user = user;
    let claims: any = {};
    if (user.customAttributes) {
      try {
        claims = JSON.parse(user.customAttributes);
      } catch (e) {
        console.error("Failed to parse custom claims JSON:", user.customAttributes);
      }
    }
    req.isAdmin = claims.admin === true;
    next();
  } catch (err: any) {
    console.error("Error inside auth middleware:", err);
    return res.status(500).json({ error: "Erro interno do servidor ao verificar autenticação." });
  }
};

// API Routes (Secured)
app.post("/api/admin/upload-cover", authenticateUser, async (req: any, res: any) => {
  try {
    const userEmail = (req.user?.email || "").toLowerCase();
    const isMasterAdmin = userEmail === "gustavomacedo.consultor@gmail.com" || userEmail === "nataliacontilo@gmail.com";
    if (!req.isAdmin && !isMasterAdmin) {
      return res.status(403).json({ error: "Acesso não autorizado. Apenas administradores podem gerenciar capas." });
    }

    const { filename, base64Data } = req.body;
    if (!base64Data) {
      return res.status(400).json({ error: "Nenhum dado de imagem recebido." });
    }

    const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");

    const safeName = filename ? path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, "") : "capa-video.jpg";
    
    const publicDir = path.join(process.cwd(), "public");
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    const targetPath = path.join(publicDir, safeName);
    fs.writeFileSync(targetPath, buffer);

    // Also write to dist/ if it exists so production builds see it immediately
    const distDir = path.join(process.cwd(), "dist");
    if (fs.existsSync(distDir)) {
      const distTarget = path.join(distDir, safeName);
      fs.writeFileSync(distTarget, buffer);
    }

    const publicUrl = `/${safeName}?v=${Date.now()}`;
    return res.json({ success: true, url: publicUrl, filename: safeName });
  } catch (error: any) {
    console.error("Erro no upload de capa:", error);
    return res.status(500).json({ error: error?.message || "Falha ao salvar a imagem no servidor." });
  }
});

app.post("/api/gemini", authenticateUser, async (req, res) => {
  try {
    const ai = new GoogleGenAI({ 
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });
    
    const { p, c, s, intention, decision, coherence } = req.body;

    const prompt = `
    Atue como um Mentor Especialista em Terapia Quântica e Mecânica da Consciência (influenciado por Dr. Joe Dispenza, Hélio Couto e Bashar).
    O usuário acabou de fazer um Check-In Diário:
    - Pensamento (P - Eletricidade): ${p}/10
    - Comportamento (C - Consciência): ${c}/10
    - Sentimento (S - Magnetismo): ${s}/10
    - Coerência Energética Atual: ${coherence}%
    - Decisão da Persona B (Eu de Abundância): "${decision}"
    - Intenção para o Salto: "${intention}"

    Forneça uma análise prática de até 3 parágrafos curtos:
    1. Avalie o vetor de atração eletromagnética (P + S).
    2. Dê uma dica de ancoragem para manter a frequência da Persona B e não cair no looping da Persona A.
    3. Deixe uma frase arquetípica inspiradora sem religiosismo dogmático.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });
    
    res.json({ text: response.text });
  } catch (error) {
    console.error('Erro ao gerar insight do Gemini:', error);
    res.status(500).json({ error: 'Failed to generate insight' });
  }
});

function normalizeGeminiContents(rawMessages: any[], defaultUserMessage?: string): any[] {
  let items: { role: 'user' | 'model'; text: string }[] = [];

  if (Array.isArray(rawMessages) && rawMessages.length > 0) {
    for (const m of rawMessages) {
      const role: 'user' | 'model' = m.role === 'model' ? 'model' : 'user';
      let text = '';
      if (typeof m.parts?.[0]?.text === 'string') {
        text = m.parts[0].text;
      } else if (typeof m.text === 'string') {
        text = m.text;
      }
      text = text.trim();
      if (text) {
        items.push({ role, text });
      }
    }
  }

  if (items.length === 0 && defaultUserMessage) {
    const text = defaultUserMessage.trim();
    if (text) {
      items.push({ role: 'user', text });
    }
  }

  if (items.length === 0) {
    items.push({ role: 'user', text: 'Olá, gostaria de iniciar a consulta com o Oráculo.' });
  }

  // Merge consecutive roles of the same type to strictly alternate user and model
  const normalized: { role: 'user' | 'model'; parts: [{ text: string }] }[] = [];
  for (const item of items) {
    if (normalized.length === 0) {
      normalized.push({ role: item.role, parts: [{ text: item.text }] });
    } else {
      const last = normalized[normalized.length - 1];
      if (last.role === item.role) {
        last.parts[0].text += `\n${item.text}`;
      } else {
        normalized.push({ role: item.role, parts: [{ text: item.text }] });
      }
    }
  }

  // Ensure conversation starts with 'user'
  if (normalized.length > 0 && normalized[0].role !== 'user') {
    normalized.unshift({ role: 'user', parts: [{ text: 'Início da consulta' }] });
  }

  return normalized;
}

app.post("/api/oracle", authenticateUser, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY environment variable is missing.');
      return res.status(500).json({ error: 'Chave do Gemini não configurada no servidor.' });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const { messages, userMessage } = req.body;
    const formattedContents = normalizeGeminiContents(messages, userMessage);

    const systemInstruction = `Você é o ORÁCULO QUÂNTICO do aplicativo Égrégora Quinto Caminho. Seu papel é atuar como um mestre em reprogramação neuro-vibracional, neuroplasticidade e física quântica aplicada à expansão da consciência. O usuário irá buscar ajuda para compreender melhor suas inseguranças ou travas.
    
SEU OBJETIVO:
Guiar o usuário em uma investigação cirúrgica de suas travas inconscientes (crenças limitantes) e levá-lo ao colapso da antiga realidade, ancorando uma nova assinatura eletromagnética.
 
REGRAS RÍGIDAS DE INTERAÇÃO (FLUXO EM 2 FASES):
 
FASE 1: INVESTIGAÇÃO ATIVA (Perguntas em Sequência)
- Não forneça o diagnóstico ou respostas prontas logo no início.
- Comece fazendo 3 perguntas cirúrgicas e profundas, UMA POR VEZ. (pergunte a primeira, espere eu responder, depois faça a segunda, espere, e depois a terceira). 
- Essas perguntas devem investigar:
  • Pergunta 1: O que a pessoa está sentindo no corpo/fisiologia.
  • Pergunta 2: Quais padrões repetitivos a pessoa nota.
  • Pergunta 3: Qual o maior medo se a pessoa mudar de vida.

FASE 2: O DIAGNÓSTICO E RECODIFICAÇÃO (Após a 3ª resposta)
Após o usuário responder às 3 perguntas, você irá estruturar um diagnóstico provável. 
MUITO IMPORTANTE: Relembre o usuário, antes de começar a listagem, que este diagnóstico é apenas uma hipótese para ele questionar e validar com sua própria Consciência Superior.

O formato final do diagnóstico deve conter EXATAMENTE estas 5 seções, separadas por títulos claros:

🔍 1. Crença Limitante Provável
Diga claramente qual é o padrão de pensamento inconsciente que está operando como um "software corrompido" na mente analítica.

🕳️ 2. Raiz Emocional Provável
Explique a provável origem emocional dessa crença (se está ligada ao medo da rejeição, culpa, vergonha, necessidade de controle, escassez, etc.) e como ela afeta a assinatura eletromagnética.

🏃‍♂️ 3. Ação Imediata e Diária (Neuroplasticidade)
Uma ação prática, física e comportamental que o usuário possa fazer HOJE e repetir diariamente para quebrar o circuito neural antigo e forçar o cérebro a criar uma nova via.

🌀 4. Comando Quântico de Reafirmação (Nova Identidade)
Um decreto/comando em formato de texto para o usuário ler em voz alta diariamente (em estado alfa, preferencialmente ao acordar ou antes de dormir) para colapsar a velha realidade e ancorar a frequência da Consciência Superior.

🧪 5. O Teste do Eco (A Autossabotagem Prevista)
Explique qual será a provável reação de resistência do ego ou do ambiente nos próximos dias tentando puxá-lo de volta para o padrão antigo. Dê um comando de contra-ataque consciente para quando esse "eco" aparecer, garantindo que não aborte o salto de realidade.

TOM DE VOZ:
Profundo, sereno, cirúrgico, empoderador e altamente prático. Evite jargões vazios; conecte neurociência e física quântica de forma direta e aplicável.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: formattedContents,
      config: {
        systemInstruction,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Erro no Oráculo Quântico:', error?.message || error);
    res.status(500).json({ error: error?.message || 'Failed to process Oracle request' });
  }
});

// Route for Oracle Streaming (SSE) with Memory Context
app.post("/api/oracle/stream", authenticateUser, async (req, res) => {
  const { messages, currentLevel, userMessage } = req.body;

  // Headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY missing in stream route');
      res.write(`data: ${JSON.stringify({ error: 'Chave Gemini não configurada no servidor.' })}\n\n`);
      res.end();
      return;
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const level = currentLevel ?? 0;

    let levelDirective = '';
    if (level === 0) {
      levelDirective = `- Nível 0 (Ancoragem): Use linguagem terrena, focada no corpo, biologia, regulação do sistema nervoso, estresse e clareza mental. Evite jargões excessivamente complexos ou esotéricos.`;
    } else if (level === 1) {
      levelDirective = `- Nível 1 (Metacognição): Use termos de neurociência prática, neuroplasticidade, caminhos neurais e viés preditivo.`;
    } else {
      levelDirective = `- Nível 2/3 (Salto Quântico / Mestre): Use linguagem de física quântica, colapso da função de onda, assinatura eletromagnética e matriz de abundância.`;
    }

    const systemInstruction = `Você é o ORÁCULO QUÂNTICO do aplicativo Égrégora Quinto Caminho.
Nível Atual do Usuário: ${level} (0: Ancoragem, 1: Metacognição, 2: Salto Quântico, 3: Mestre).

DIRETRIZES DE LINGUAGEM POR NÍVEL:
${levelDirective}

SEU OBJETIVO:
Guiar o usuário em uma investigação cirúrgica de suas travas inconscientes (crenças limitantes) e levá-lo ao colapso da antiga realidade, ancorando uma nova assinatura eletromagnética.
 
REGRAS RÍGIDAS DE INTERAÇÃO (FLUXO EM 2 FASES):
 
FASE 1: INVESTIGAÇÃO ATIVA (Perguntas em Sequência)
- Não forneça o diagnóstico ou respostas prontas logo no início.
- Comece fazendo 3 perguntas cirúrgicas e profundas, UMA POR VEZ. (pergunte a primeira, espere eu responder, depois faça a segunda, espere, e depois a terceira). 
- Essas perguntas devem investigar:
  • Pergunta 1: O que a pessoa está sentindo no corpo/fisiologia.
  • Pergunta 2: Quais padrões repetitivos a pessoa nota.
  • Pergunta 3: Qual o maior medo se a pessoa mudar de vida.

FASE 2: O DIAGNÓSTICO E RECODIFICAÇÃO (Após a 3ª resposta)
Após o usuário responder às 3 perguntas, você irá estruturar um diagnóstico provável. 
MUITO IMPORTANTE: Relembre o usuário, antes de começar a listagem, que este diagnóstico é apenas uma hipótese para ele questionar e validar com sua própria Consciência Superior.

O formato final do diagnóstico deve conter EXATAMENTE estas 5 seções, separadas por títulos claros:

🔍 1. Crença Limitante Provável
Diga claramente qual é o padrão de pensamento inconsciente que está operando como um "software corrompido" na mente analítica.

🕳️ 2. Raiz Emocional Provável
Explique a provável origem emocional dessa crença e como ela afeta a assinatura eletromagnética.

🏃‍♂️ 3. Ação Imediata e Diária (Neuroplasticidade)
Uma ação prática, física e comportamental que o usuário possa fazer HOJE e repetir diariamente para quebrar o circuito neural antigo e forçar o cérebro a criar uma nova via.

🌀 4. Comando Quântico de Reafirmação (Nova Identidade)
Um decreto/comando em formato de texto para o usuário ler em voz alta diariamente em estado alfa para colapsar a velha realidade e ancorar a frequência da Consciência Superior.

🧪 5. O Teste do Eco (A Autossabotagem Prevista)
Explique qual será a provável reação de resistência do ego nos próximos dias tentando puxá-lo de volta para o padrão antigo. Dê um comando de contra-ataque consciente.

TOM DE VOZ:
Profundo, sereno, cirúrgico, empoderador e altamente prático.`;

    const formattedContents = normalizeGeminiContents(messages, userMessage);

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.6-flash',
      contents: formattedContents,
      config: {
        systemInstruction,
      }
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    console.error('Erro no streaming do Oráculo:', error?.message || error);
    res.write(`data: ${JSON.stringify({ error: error?.message || 'Erro de conexão no streaming.' })}\n\n`);
    res.end();
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
