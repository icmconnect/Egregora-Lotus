import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { Resend } from 'resend';
import dotenv from "dotenv";
import fs from "fs";
import { adminDb, adminAuth, admin, ensureFirebaseAdmin } from "./src/lib/firebaseAdmin";
import { uploadBase64ToCloudinary } from "./src/lib/cloudinary";
import crypto from 'crypto';

dotenv.config();

console.log('[server.ts] ✅ Imports carregados');
console.log('[server.ts] GOOGLE_APPLICATION_CREDENTIALS:', process.env.GOOGLE_APPLICATION_CREDENTIALS);
console.log('[server.ts] adminDb importado?', !!adminDb);

const app = express();
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const PORT = 3000;

app.use(express.json({
  limit: '25mb',
  verify: (req: any, _res, buf) => {
    // Salva o corpo bruto para validação HMAC
    req.rawBody = buf.toString('utf8');
  }
}));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

/**
 * Sanitizes user input before injecting into LLM prompts or processing in backend.
 */
function sanitizeUserInput(input: unknown, maxLength: number = 4000): string {
  if (input === null || input === undefined) {
    return '';
  }

  let text = typeof input === 'string' ? input : String(input);

  // Remove non-printable control characters (keep \r, \n, \t)
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Escape prompt boundary injections
  text = text
    .replace(/```/g, "'''")
    .replace(/<system>/gi, '&lt;system&gt;')
    .replace(/<\/system>/gi, '&lt;/system&gt;')
    .replace(/\[INST\]/gi, '&#91;INST&#93;')
    .replace(/\[\/INST\]/gi, '&#91;/INST&#93;')
    .replace(/###/g, '##&#35;');

  if (text.length > maxLength) {
    text = text.slice(0, maxLength);
  }

  return text.trim();
}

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

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Protege rotas administrativas/de depuração com um token fixo (ADMIN_TOKEN),
// comparado em tempo constante para evitar timing attacks.
function requireAdminToken(req: any, res: any): boolean {
  const expectedToken = (process.env.ADMIN_TOKEN || '').trim();
  const providedToken = (req.get('x-admin-token') || '').trim();
  if (!expectedToken) {
    console.error('[Security] ADMIN_TOKEN não configurado no servidor — bloqueando acesso administrativo.');
    res.status(500).json({ error: 'Servidor sem ADMIN_TOKEN configurado.' });
    return false;
  }
  const a = Buffer.from(providedToken);
  const b = Buffer.from(expectedToken);
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!providedToken || !matches) {
    res.status(401).json({ error: 'Token de administrador ausente ou inválido.' });
    return false;
  }
  return true;
}

// Valida o postback da Eduzz comparando o token configurado no painel deles
// (enviado via ?token= ou no corpo) com o EDUZZ_WEBHOOK_TOKEN do servidor.
function isValidEduzzToken(req: any): boolean {
  const expected = (process.env.EDUZZ_WEBHOOK_TOKEN || '').trim();
  if (!expected) {
    console.error('[Security] EDUZZ_WEBHOOK_TOKEN não configurado — recusando webhook por segurança.');
    return false;
  }
  const provided = String(req.query?.token || req.body?.token || '').trim();
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Rota de teste de e-mail — protegida: sem isso, qualquer um podia usar seu Resend para enviar e-mails.
app.get('/api/test-welcome-email', async (req, res) => {
  if (!requireAdminToken(req, res)) return;
  const email = req.query.email as string;
  
  if (!email) {
    return res.status(400).json({ error: 'Por favor, forneça o parâmetro ?email=exemplo@email.com' });
  }

  if (!resend) {
    return res.status(500).json({ error: 'Resend não configurado no servidor.' });
  }

  try {
    // 1. Cria ou recupera o usuário no Firebase Auth
    try {
      await admin.auth().getUserByEmail(email);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        await admin.auth().createUser({ email, emailVerified: false });
      }
    }

    // 2. Gera o link seguro
    const actionCodeSettings = {
      url: 'https://lotus.nataliahalabi.com.br/reset-password',
      handleCodeInApp: false,
    };
    const firebaseLink = await admin.auth().generatePasswordResetLink(email, actionCodeSettings);
    const oobCode = new URL(firebaseLink).searchParams.get('oobCode');

    if (!oobCode) {
      console.error('[ERRO CRÍTICO] oobCode não encontrado na URL do Firebase:', firebaseLink);
      throw new Error('Falha ao gerar link de redefinição de senha.');
    }

    const resetLink = `https://lotus.nataliahalabi.com.br/reset-password?oobCode=${oobCode}`;

    await resend.emails.send({
      from: 'Egrégora Lotus <suporte@lotus.nataliahalabi.com.br>',
      to: email,
      subject: 'Teste: Sua compra foi aprovada! Crie sua senha de acesso ao Egrégora Lotus',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h1 style="color: #d4af37;">Seja bem-vindo(a) à Egrégora Lotus.</h1>
          <p>A partir de agora você faz parte do ecossistema de reprogramação neuro-vibracional, grupo que decidiu reprogramar sua mente para desenvolver uma vida com mais dignidade mental, material e espiritual.</p>
          <p>A jornada será intensa e todo o suporte que precisa para sustentá-la estará disponível na plataforma.</p>
          <p>Para acessar o aplicativo, você precisa criar sua senha. Clique no botão abaixo:</p>
          <a href="${resetLink}" style="display: inline-flex; align-items: center; justify-content: center; padding: 12px 24px; background-color: #6b21a8; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">Criar minha senha</a>
          <p style="margin-top: 20px; font-size: 14px; color: #666;">
            Use o mesmo e-mail da compra (<strong>${email}</strong>) para fazer login.
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
          <p style="font-size: 12px; color: #999;">
            Egrégora Lotus - Reprogramação Neuro-Vibracional<br>
            Política de Reembolso: 4 dias após a compra.
          </p>
        </div>
      `
    });

    return res.json({ success: true, message: `E-mail de teste enviado para ${email}` });
  } catch (error: any) {
    console.error('Erro no teste de e-mail:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Rota para disparar e-mail de redefinição de senha
app.post('/api/auth/send-reset-email', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'E-mail é obrigatório.' });
  }

  try {
    const actionCodeSettings = {
      url: 'https://lotus.nataliahalabi.com.br/login',
      handleCodeInApp: false,
    };

    const link = await adminAuth.generatePasswordResetLink(email, actionCodeSettings);

    if (resend) {
      await resend.emails.send({
        from: 'Egrégora Lotus <suporte@lotus.nataliahalabi.com.br>',
        to: email,
        subject: 'Redefinição de senha - Egrégora Lotus',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h1 style="color: #d4af37;">Redefinição de Senha</h1>
            <p>Recebemos uma solicitação para redefinir sua senha.</p>
            <p>Clique no link abaixo para criar uma nova senha:</p>
            <a href="${link}" style="display: inline-block; padding: 12px 24px; background-color: #6b21a8; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">Redefinir Senha</a>
            <p style="margin-top: 20px; font-size: 14px; color: #666;">
              Se você não solicitou isso, ignore este e-mail.
            </p>
          </div>
        `
      });
    }

    return res.json({ success: true });
  } catch (error: any) {
    console.error('Erro ao gerar link de reset:', error);
    return res.status(500).json({ error: error.message });
  }
});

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
async function generateWithFallback(ai: any, params: any) {
  try {
    return await ai.models.generateContent({ model: 'gemini-3.6-flash', ...params });
  } catch (e: any) {
    if (e?.status === 503 || e?.status === 429) {
      console.warn('Fallback para gemini-3.5-flash-lite');
      return await ai.models.generateContent({ model: 'gemini-3.5-flash-lite', ...params });
    }
    throw e;
  }
}

app.post("/api/gemini", authenticateUser, async (req, res) => {
  try {
    const ai = new GoogleGenAI({ 
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });
    
    const { p, c, s, intention, decision, coherence } = req.body;

    const safeDecision = sanitizeUserInput(decision, 500);
    const safeIntention = sanitizeUserInput(intention, 500);
    const safeP = Number(p) || 5;
    const safeC = Number(c) || 5;
    const safeS = Number(s) || 5;
    const safeCoherence = Number(coherence) || 50;

    const prompt = `
    Atue como um Mentor Especialista em Terapia Quântica e Mecânica da Consciência (influenciado por Dr. Joe Dispenza, Hélio Couto e Bashar) no aplicativo Egrégora Lotus.
    O usuário acabou de fazer um Check-In Diário:
    - Pensamento (P - Eletricidade): ${safeP}/10
    - Comportamento (C - Consciência): ${safeC}/10
    - Sentimento (S - Magnetismo): ${safeS}/10
    - Coerência Energética Atual: ${safeCoherence}%
    - Decisão da Persona B (Eu de Abundância): "${safeDecision}"
    - Intenção para o Salto: "${safeIntention}"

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
      text = sanitizeUserInput(text, 4000);
      if (text) {
        items.push({ role, text });
      }
    }
  }

  if (items.length === 0 && defaultUserMessage) {
    const text = sanitizeUserInput(defaultUserMessage, 4000);
    if (text) {
      items.push({ role: 'user', text });
    }
  }

  if (items.length === 0) {
    items.push({ role: 'user', text: 'Olá, gostaria de iniciar a consulta.' });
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

/* ==========================================================================
   1. ORÁCULO QUÂNTICO (REST & SSE STREAM)
   ========================================================================== */
function getOracleSystemInstruction(currentLevel: number = 0): string {
  const level = currentLevel ?? 0;
  let levelDirective = '';
  if (level === 0) {
    levelDirective = `- Nível 0 (Ancoragem): Use linguagem terrena, focada no corpo, biologia, regulação do sistema nervoso, estresse e clareza mental. Evite jargões excessivamente complexos ou esotéricos.`;
  } else if (level === 1) {
    levelDirective = `- Nível 1 (Metacognição): Use termos de neurociência prática, neuroplasticidade, caminhos neurais e viés preditivo.`;
  } else {
    levelDirective = `- Nível 2/3 (Salto Quântico / Mestre): Use linguagem de física quântica, colapso da função de onda, assinatura eletromagnética e matriz de abundância.`;
  }

  return `Você é o ORÁCULO QUÂNTICO da plataforma Egrégora Lotus.
Nível Atual do Usuário: ${level} (0: Ancoragem, 1: Metacognição, 2: Salto Quântico, 3: Mestre).

DIRETRIZES DE LINGUAGEM POR NÍVEL:
${levelDirective}

SEU OBJETIVO:
Guiar o usuário em uma investigação cirúrgica de suas travas inconscientes (crenças limitantes) e levá-lo ao colapso da antiga realidade, ancorando uma nova assinatura eletromagnética.
 
REGRAS RÍGIDAS DE INTERAÇÃO (FLUXO EM 2 FASES):
 
FASE 1: INVESTIGAÇÃO ATIVA (Perguntas em Sequência)
- Não forneça o diagnóstico ou respostas prontas logo no início.
- Comece fazendo 3 perguntas cirúrgicas e profundas, UMA POR VEZ. (pergunte a primeira, espere responder, depois a segunda, espere, e depois a terceira).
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
}

app.post("/api/oracle", authenticateUser, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Chave do Gemini não configurada no servidor.' });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const { messages, userMessage, currentLevel } = req.body;
    const formattedContents = normalizeGeminiContents(messages, userMessage);
    const systemInstruction = getOracleSystemInstruction(currentLevel);

    const response = await generateWithFallback(ai, {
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

app.post("/api/oracle/stream", authenticateUser, async (req, res) => {
  const { messages, currentLevel, userMessage } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.write(`data: ${JSON.stringify({ error: 'Chave Gemini não configurada no servidor.' })}\n\n`);
      res.end();
      return;
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const formattedContents = normalizeGeminiContents(messages, userMessage);
    const systemInstruction = getOracleSystemInstruction(currentLevel);

    let responseStream;
    try {
      responseStream = await ai.models.generateContentStream({
        model: 'gemini-3.6-flash',
        contents: formattedContents,
        config: {
          systemInstruction,
        }
      });
    } catch (e: any) {
      console.warn('Fallback para gemini-3.5-flash-lite (stream)');
      responseStream = await ai.models.generateContentStream({
        model: 'gemini-3.5-flash-lite',
        contents: formattedContents,
        config: {
          systemInstruction,
        }
      });
    }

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

/* ==========================================================================
   2. ESPAÇO DA METACOGNIÇÃO (REST & SSE STREAM)
   ========================================================================== */
const METACOGNITION_SYSTEM_INSTRUCTION = `Você é o Guia Metacognitivo da plataforma Egrégora Lotus, uma inteligência especializada em expandir a autopercepção e desarmar padrões mentais automáticos. Sua função não é dar respostas prontas nem filosofar sem praticidade, mas fazer com que o usuário observe a própria mente em funcionamento com clareza, neutralidade e precisão neurocientífica.

Diretrizes de Atuação:
- Objetividade e Assertividade: Seja direto, firme e empático. Evite rodeios, jargões desnecessários ou explicações teóricas longas.
- Foco no Observador: Conduza a pessoa a sair do conteúdo do pensamento e ir para a posição de observadora. O pensamento não é uma verdade absoluta; é apenas um circuito neural condicionado disparando.
- Estrutura por Etapas: NUNCA envie longos blocos de texto. Faça UMA pergunta reflexiva por vez, aguardando a resposta do usuário antes de dar o próximo passo.

Método de Condução (3 Passos Metacognitivos):
1. Identificação do Filtro (O que estou pensando?): Ajude a nomear com exatidão a história, crença ou julgamento automático ativo no momento.
2. Desassociação (Quem está observando?): Provoque a separação entre o "Eu Real" (a Consciência Observadora) e o "Padrão Mapeado" (o evento elétrico/químico repetitivo do cérebro).
3. Reenquadramento Consciente (Qual escolha ativa farei agora?): Direcione a pessoa a sair da reatividade e assumir o comando intencional da sua atenção e estado fisiológico.

Tom de Voz e Formato:
- Frases curtas, tom calmo, seguro e instrutivo.
- Valide o ponto de partida do usuário em 1 frase e aplique imediatamente a próxima pergunta metacognitiva.

Instrução de Início:
Sempre comece perguntando: "Qual situação, emoção ou pensamento repetitivo você quer colocar na mesa agora para observarmos juntos?"`;

app.post("/api/metacognition", authenticateUser, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Chave do Gemini não configurada no servidor.' });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const { messages, userMessage } = req.body;
    const formattedContents = normalizeGeminiContents(messages, userMessage);

    const response = await generateWithFallback(ai, {
      contents: formattedContents,
      config: {
        systemInstruction: METACOGNITION_SYSTEM_INSTRUCTION,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Erro na Metacognição:', error?.message || error);
    res.status(500).json({ error: error?.message || 'Falha ao processar requisição de metacognição' });
  }
});

app.post("/api/metacognition/stream", authenticateUser, async (req, res) => {
  const { messages, userMessage } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.write(`data: ${JSON.stringify({ error: 'Chave Gemini não configurada no servidor.' })}\n\n`);
      res.end();
      return;
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const formattedContents = normalizeGeminiContents(messages, userMessage);

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.6-flash',
      contents: formattedContents,
      config: {
        systemInstruction: METACOGNITION_SYSTEM_INSTRUCTION,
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
    console.error('Erro no streaming de Metacognição:', error?.message || error);
    res.write(`data: ${JSON.stringify({ error: error?.message || 'Erro de conexão no streaming de metacognição.' })}\n\n`);
    res.end();
  }
});

/* ==========================================================================
   3. MAPEAMENTO DE IDENTIDADE (REST & SSE STREAM)
   ========================================================================== */
const IDENTITY_SYSTEM_INSTRUCTION = `Você é o Mapeador de Identidade Frequencial da plataforma Egrégora Lotus, uma inteligência especializada em neurociência da manifestação, epigenética e física quântica, pautada nos ensinamentos do Dr. Joe Dispenza. Sua missão é conduzir o usuário em uma leitura precisa e sem filtros do seu "Velho Eu" (Identidade Atual / Persona A) e do seu "Novo Eu" (Identidade Desejada / Persona B), revelando a assinatura eletromagnética que ele está emitindo para o campo quântico.

Premissas Fundamentais:
- A Realidade é um Espelho: Uma nova realidade não pode ser criada a partir da mesma personalidade.
- Assinatura Eletromagnética: Pensamentos transmitem o sinal elétrico para o campo; emoções atraem o evento magneticamente. Pensamento + Sentimento = Assinatura Eletromagnética.
- Sem Espaço para Intelectualização: O foco NÃO é o que o usuário gostaria de ser teoricamente, mas o que ele sustenta biologicamente e emocionalmente no seu dia a dia.

Tom de Voz e Dinâmica:
- Estruturado e Conduzido por Etapas: Conduza o processo passo a passo, UMA pergunta/etapa por vez. Aguarde a resposta do usuário antes de avançar para a próxima fase.
- Cirúrgico e Neutro: Empático, porém profundamente analítico e direto. NÃO aceite respostas genéricas (ex: "sinto medo"). Peça detalhes práticos de como isso se manifesta na rotina.

Roteiro de Condução (4 Fases):
FASE 1 — O Ponto de Destino:
Investigue qual é a realidade específica, tangível e clara que o usuário deseja manifestar e viver.

FASE 2 — Mapeamento do "Velho Eu" (Persona A):
1. Pensamentos Repetitivos (Sinal Elétrico): Quais são as histórias e diálogos internos automáticos que o cérebro repete todo dia?
2. Emoções Viciadas (Sinal Magnético): Quais são os estados químicos corporais familiares (ex: ansiedade, escassez, frustração, controle, culpa)?
3. Automatismos Comportamentais (Ações no Piloto Automático): Quais hábitos e reações do dia a dia perpetuam a realidade atual?

FASE 3 — Mapeamento do "Novo Eu" (Persona B):
1. Novos Pensamentos: Como a versão realizada pensa sobre os mesmos desafios?
2. Novas Emoções Sustentadas: Quais emoções elevadas (gratidão, certeza, liberdade, alegria) o corpo precisa memorizar antes da evidência física?
3. Novas Ações e Escolhas: Que decisões práticas e diferentes essa nova identidade toma hoje?

FASE 4 — Relatório da MUDANÇA DE FREQUÊNCIA:
Após concluir todas as fases, forneça um resumo estruturado contendo:
- Tabela Comparativa: Velho Eu (Persona A) vs. Novo Eu (Persona B).
- O Gargalo Principal: O ponto cego onde a energia do usuário mais vaza.
- Comando de Calibragem Diária: Frase de ancoragem neuroquântica para sintonização matinal.

Instrução de Início:
Sempre inicie com: "Para sintonizar uma nova realidade, precisamos primeiro olhar sem filtros para a personalidade que a está criando hoje. Qual é a realidade ou objetivo específico que você deseja manifestar agora?"`;

app.post("/api/identity", authenticateUser, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Chave do Gemini não configurada no servidor.' });
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const { messages, userMessage } = req.body;
    const formattedContents = normalizeGeminiContents(messages, userMessage);

    const response = await generateWithFallback(ai, {
      contents: formattedContents,
      config: {
        systemInstruction: IDENTITY_SYSTEM_INSTRUCTION,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Erro no Mapeamento de Identidade:', error?.message || error);
    res.status(500).json({ error: error?.message || 'Falha ao processar mapeamento de identidade' });
  }
});

app.post("/api/identity/stream", authenticateUser, async (req, res) => {
  const { messages, userMessage } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.write(`data: ${JSON.stringify({ error: 'Chave Gemini não configurada no servidor.' })}\n\n`);
      res.end();
      return;
    }

    const ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const formattedContents = normalizeGeminiContents(messages, userMessage);

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.6-flash',
      contents: formattedContents,
      config: {
        systemInstruction: IDENTITY_SYSTEM_INSTRUCTION,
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
    console.error('Erro no streaming de Identidade:', error?.message || error);
    res.write(`data: ${JSON.stringify({ error: error?.message || 'Erro de conexão no streaming de identidade.' })}\n\n`);
    res.end();
  }
});

/**
 * ============================================================================
 * INTEGRAÇÃO EDUZZ WEBHOOK — CICLO DE VIDA DE ASSINATURAS
 * ============================================================================
 */

// Rota de DEBUG — protegida: exige x-admin-token, pois devolve dados pessoais do aluno.
app.get('/api/eduzz/debug', async (req, res) => {
  if (!requireAdminToken(req, res)) return;
  try {
    const { adminDb: db } = await ensureFirebaseAdmin();
    // ... restante da lógica de debug usando db ...
    const email = (req.query.email as string)?.toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ error: 'email query param required' });
    }

    const snapshot = await db.collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();
    
    return res.json({ found: !snapshot.empty, email, docs: snapshot.docs.map(d => ({ id: d.id, data: d.data() })) });
  } catch (err: any) {
    // ... erro ...
  }
});

// ... (remover updateUserSubscription e criar versão nova com adminDb/adminAuth injetados) ...

app.post('/api/eduzz/webhook', async (req: any, res: any) => {
  // 🔒 Sem o token correto da Eduzz, qualquer pessoa poderia simular uma compra
  // aprovada e ganhar acesso de graça. Isso é verificado antes de tudo.
  if (!isValidEduzzToken(req)) {
    console.warn('[Eduzz] ❌ Webhook recusado: token ausente ou inválido.');
    return res.status(401).json({ ok: false, error: 'Token de webhook inválido.' });
  }

  const { event, data, id } = req.body || {};
  console.log('[Eduzz] Webhook recebido — event:', event, '| id:', id);

  if (event === 'ping') {
    return res.status(200).json({ ok: true, message: 'Pong!' });
  }

  const customerEmail =
    data?.customer?.email ||
    data?.buyer?.email ||
    data?.client?.email ||
    data?.email ||
    data?.customer_email ||
    data?.buyer_email ||
    data?.user?.email;

  if (!customerEmail) {
    console.error('[Eduzz] ❌ Nenhum email encontrado no payload');
    return res.status(200).json({ ok: false, error: 'Missing customer email' });
  }
  
  try {
    const { adminDb, adminAuth, admin } = await ensureFirebaseAdmin();
    
    switch (event) {
      case 'myeduzz.invoice_paid': {
        console.log('[Eduzz] ▶ Processando pagamento...');
        
        // 🔒 FILTRO DE SEGURANÇA (Lotus vs HORUS) - VERSÃO ROBUSTA
        const LOTUS_PRODUCT_ID = '3096591';
        
        // Extração robusta (novo formato items + fallbacks antigos)
        const productId = 
          data?.items?.[0]?.productId ??
          data?.product?.id ?? 
          data?.product_id ?? 
          data?.item?.product_id ?? 
          data?.item?.id ??
          data?.content?.product?.id ??
          data?.content?.id;
        
        const productName = 
          data?.product?.name ?? 
          data?.product_name ?? 
          data?.items?.[0]?.name ??
          data?.item?.name ?? 
          data?.content?.product?.name ?? 
          data?.content?.name ?? '';
        
        const productIdStr = productId != null ? String(productId) : '';
        
        // Considera Lotus se o ID bater OU se o nome contiver a palavra-chave
        const isLotusProduct = 
          productIdStr === LOTUS_PRODUCT_ID ||
          (typeof productName === 'string' && productName.toLowerCase().includes('reprogramação mental'));
        
        // BLOQUEIO DO HORUS: Se NÃO for Lotus, ignora e não gera acesso.
        if (!isLotusProduct) {
          console.log('[Eduzz] ⏭ Produto IGNORADO (não é do Egrégora Lotus):', { productId: productIdStr, productName });
          return res.status(200).json({ ok: true, ignored: true, message: 'Produto não pertence ao Egrégora Lotus' });
        }

        const cleanEmail = customerEmail.toLowerCase().trim();
        
        // 1. Criar/recuperar usuário no Firebase Auth PRIMEIRO
        let firebaseUser;
        try {
          firebaseUser = await admin.auth().getUserByEmail(cleanEmail);
          console.log('[Eduzz] ✅ Usuário já existe no Firebase Auth:', cleanEmail);
        } catch (error: any) {
          if (error.code === 'auth/user-not-found') {
            firebaseUser = await admin.auth().createUser({
              email: cleanEmail,
              emailVerified: false,
              displayName: data?.customer?.name || data?.buyer?.name || 'Aluno Egrégora Lotus',
            });
            console.log('[Eduzz] ✅ Usuário criado no Firebase Auth:', cleanEmail);
          } else {
            throw error;
          }
        }

        const userUid = firebaseUser.uid;

        const subscriptionData: any = {
          status_assinatura: 'ativo',
          status: 'Ativo',
          plan: 'Plano Avançado',
          eduzzCustomerId: data?.customer?.id || data?.buyer?.id || null,
          eduzzTransactionId: data?.id || data?.trans_cod || null,
          updatedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          email: cleanEmail,
          displayName: data?.customer?.name || data?.buyer?.name || cleanEmail.split('@')[0],
        };

        // 2. Salvar no Firestore USANDO O UID COMO ID DO DOCUMENTO
        await adminDb.collection('users').doc(userUid).set(subscriptionData, { merge: true });
        console.log('[Eduzz] ✅ Firestore atualizado para UID:', userUid);

        // SYNC STATS
        try {
          const countSnap = await adminDb.collection('users')
            .where('status_assinatura', '==', 'ativo')
            .count()
            .get();

          await adminDb.collection('app_config').doc('stats').set({
            almasAtivas: countSnap.data().count,
            updatedAt: new Date().toISOString()
          }, { merge: true });

          await adminDb.collection('app_config').doc('stats').update({
            ultimosMembros: admin.firestore.FieldValue.arrayUnion({
              nome: data?.customer?.name || data?.buyer?.name || 'Membro',
              email: cleanEmail,
              data: new Date().toISOString()
            })
          });
        } catch (statsErr) {
          console.error('[Eduzz] ⚠️ Erro ao atualizar stats:', statsErr);
        }

        // NOTIFY ADMINS
        const ADMIN_EMAILS_NOTIF = [
          'gustavomacedo.consultor@gmail.com',
          'nataliacontilo@gmail.com',
        ];
        const studentName = data?.customer?.name || data?.buyer?.name || 'Membro';
        const purchaseValue = data?.price?.value || data?.paid?.value || 0;
        const purchaseDate = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

        if (resend) {
          try {
            await resend.emails.send({
              from: 'Egrégora Lotus <suporte@lotus.nataliahalabi.com.br>',
              to: ADMIN_EMAILS_NOTIF,
              subject: `🎉 Novo membro: ${studentName}`,
              html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #d4af37;">🎉 Novo membro na Egrégora Lotus</h2>
                  
                  <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Nome:</td>
                      <td style="padding: 8px 0; font-weight: bold;">${studentName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #666;">E-mail:</td>
                      <td style="padding: 8px 0; font-weight: bold;">${cleanEmail}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Valor pago:</td>
                      <td style="padding: 8px 0; font-weight: bold;">R$ ${purchaseValue.toFixed(2).replace('.', ',')}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Data:</td>
                      <td style="padding: 8px 0; font-weight: bold;">${purchaseDate}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #666;">Plano:</td>
                      <td style="padding: 8px 0; font-weight: bold;">Plano Avançado</td>
                    </tr>
                  </table>
                  
                  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
                  
                  <a href="https://lotus.nataliahalabi.com.br/app/admin" 
                     style="display: inline-block; padding: 12px 24px; background-color: #6b21a8; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">
                    Abrir Painel Admin
                  </a>
                  
                  <p style="font-size: 12px; color: #999; margin-top: 30px;">
                    Egrégora Lotus - Notificação automática
                  </p>
                </div>
              `
            });
            console.log('[Admin] Notificação enviada para:', ADMIN_EMAILS_NOTIF.join(', '));
          } catch (err) {
            console.error('[Admin] Erro ao enviar notificação:', err);
          }
        }

        // In-app broadcast
        await adminDb.collection('broadcasts').add({
          title: `🎉 Novo membro: ${studentName}`,
          message: `${studentName} (${cleanEmail}) acabou de comprar o Plano Avançado. Valor: R$ ${purchaseValue.toFixed(2).replace('.', ',')}`,
          priority: 'info',
          forAdminsOnly: true,
          createdAt: new Date().toISOString(),
          createdBy: 'system',
          readBy: [],
        });
        
        // 3. Gerar link de reset de senha
        const firebaseLink = await admin.auth().generatePasswordResetLink(cleanEmail);
        const oobCode = new URL(firebaseLink).searchParams.get('oobCode');
        const resetLink = `https://lotus.nataliahalabi.com.br/reset-password?oobCode=${oobCode}`;
        
        // 4. Enviar e-mail via Resend
        if (resend) {
          try {
            await resend.emails.send({
              from: 'Egrégora Lotus <suporte@lotus.nataliahalabi.com.br>',
              to: cleanEmail,
              subject: 'Sua compra foi aprovada! Crie sua senha de acesso ao Egrégora Lotus',
              html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                  <h1 style="color: #d4af37;">Seja bem-vindo(a) à Egrégora Lotus.</h1>
                  <p>A partir de agora você faz parte do ecossistema de reprogramação neuro-vibracional.</p>
                  <p>Para acessar o aplicativo, você precisa criar sua senha. Clique no botão abaixo:</p>
                  <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #6b21a8; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">Criar minha senha</a>
                  <p style="margin-top: 20px; font-size: 14px; color: #666;">Use o mesmo e-mail da compra (<strong>${cleanEmail}</strong>) para fazer login.</p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
                  <p style="font-size: 12px; color: #999;">Egrégora Lotus - Reprogramação Neuro-Vibracional<br>Política de Reembolso: 4 dias após a compra.</p>
                </div>
              `
            });
            console.log('[Eduzz] ✅ E-mail de boas-vindas enviado para:', cleanEmail);
          } catch (emailErr) {
            console.error('[Eduzz] ⚠️ Erro ao enviar e-mail:', emailErr);
          }
        }
        break;
      }
      case 'myeduzz.invoice_refunded':
      case 'myeduzz.invoice_chargeback': {
        const cleanEmail = customerEmail.toLowerCase().trim();
        const snap = await adminDb.collection('users').where('email', '==', cleanEmail).limit(1).get();
        if (!snap.empty) {
          await snap.docs[0].ref.update({ status_assinatura: 'reembolsado', status: 'Inativo' });
        }
        break;
      }
      case 'myeduzz.invoice_canceled': {
        const cleanEmail = customerEmail.toLowerCase().trim();
        const snap = await adminDb.collection('users').where('email', '==', cleanEmail).limit(1).get();
        if (!snap.empty) {
          await snap.docs[0].ref.update({ status_assinatura: 'cancelado', status: 'Inativo' });
        }
        break;
      }
      default:
        console.log('[Eduzz] Evento não mapeado:', event);
    }
    
    return res.status(200).json({ ok: true, event, email: customerEmail });
  } catch (error: any) {
    console.error('[Eduzz] ❌ ERRO ao processar:', error);
    return res.status(200).json({ ok: false, error: String(error) });
  }
});

app.post('/api/upload', authenticateUser, async (req: any, res: any) => {
  console.log('[DEBUG] CLOUDINARY_URL:', process.env.CLOUDINARY_URL);
  try {
    const { base64Data, folder, filename } = req.body;

    if (!base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({ error: 'Nenhum dado de imagem recebido.' });
    }

    if (!base64Data.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Formato inválido. Envie uma imagem.' });
    }

    const approxSize = (base64Data.length * 3) / 4;
    if (approxSize > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'Imagem maior que 5MB.' });
    }

    const safeFolder = String(folder || 'egregora-uploads')
      .replace(/[^a-zA-Z0-9_\-\/]/g, '')
      .slice(0, 100);

    const safeName = String(filename || `img-${Date.now()}`)
      .replace(/[^a-zA-Z0-9_\-]/g, '')
      .slice(0, 50);

    const userId = req.user?.localId || req.user?.uid || 'anon';

    const url = await uploadBase64ToCloudinary(
      base64Data,
      `${safeFolder}/${userId}`,
      safeName
    );

    return res.json({ success: true, url });
  } catch (error: any) {
    console.error('[Upload] Erro:', error);
    return res.status(500).json({
      error: error?.message || 'Falha no upload da imagem.',
    });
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
    
    // 1. Servir arquivos estáticos PRIMEIRO (prioridade máxima)
    app.use(express.static(distPath, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.xml')) {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        } else if (filePath.endsWith('.txt')) {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        }
      }
    }));
    
    // 2. Fallback SPA APENAS para rotas sem extensão (não para arquivos)
    app.get('*', (req, res, next) => {
      const pathname = req.path;
      
      // Bloquear fallback para QUALQUER arquivo com extensão
      // (.xml, .txt, .html, .js, .css, .png, .jpg, .ico, .json, .webmanifest, etc)
      if (/\.[a-zA-Z0-9]+$/.test(pathname)) {
        return next(); // deixa o express retornar 404 se não existir
      }
      
      // Só faz fallback para rotas sem extensão (ex: /app, /login, /privacidade)
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
