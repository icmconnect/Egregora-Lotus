import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, ShieldCheck, CheckCircle2, RotateCcw, Share2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAppContext } from '../context/AppContext';
import { OracleMessage } from '../types';
import DecreeCardModal from '../components/DecreeCardModal';
import { auth } from '../lib/firebase';

function parseAndExtractEchoTest(text: string) {
  if (!text) return null;
  const regex = /(?:5[\.\)\s\-]*|🧪[\s]*5[\.\)\s\-]*|O Teste do Eco|Teste do Eco|Autossabotagem Prevista)([\s\S]*)/i;
  const match = text.match(regex);
  if (!match) return null;

  const sectionText = match[1].trim();
  const lines = sectionText.split('\n').map(l => l.trim()).filter(Boolean);

  let egoResistancePattern = '';
  let counterAttackCommand = '';

  for (let line of lines) {
    if (line.toLowerCase().includes('comando') || line.toLowerCase().includes('contra-ataque') || line.toLowerCase().includes('decreto')) {
      counterAttackCommand += ' ' + line.replace(/^[^a-zA-ZÀ-ÿ0-9]+/, '');
    } else {
      egoResistancePattern += ' ' + line.replace(/^[^a-zA-ZÀ-ÿ0-9]+/, '');
    }
  }

  egoResistancePattern = egoResistancePattern.trim();
  counterAttackCommand = counterAttackCommand.trim();

  if (!counterAttackCommand && lines.length > 1) {
    counterAttackCommand = lines[lines.length - 1];
  }

  if (!egoResistancePattern) {
    egoResistancePattern = sectionText.slice(0, 180);
  }

  return {
    egoResistancePattern: egoResistancePattern || "Previsão de resistência do ego pelo Oráculo Quântico.",
    counterAttackCommand: counterAttackCommand || "Manter a vigilância metacognitiva e aplicar a interrupção de padrão imediata.",
  };
}

interface ChatMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

export default function Oracle() {
  const { state, userLevel, effectiveUser, updateEchoTest, saveOracleMessages, clearOracleMessages } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loadingOracle, setLoadingOracle] = useState(false);
  const [detectedEchoTest, setDetectedEchoTest] = useState<string | null>(null);
  const [isDecreeModalOpen, setIsDecreeModalOpen] = useState(false);
  const [modalDecreeText, setModalDecreeText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync state.oracleMessages into local chat state on mount or user change, avoiding overwrite while streaming
  useEffect(() => {
    if (loadingOracle) return;
    if (state.oracleMessages && state.oracleMessages.length > 0) {
      const loaded: ChatMessage[] = state.oracleMessages.map(m => ({
        role: m.role as 'user' | 'model',
        parts: [{ text: m.text }]
      }));
      setMessages(loaded);
    } else {
      setMessages([]);
    }
  }, [state.oracleMessages, loadingOracle]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const levelLabels = {
    0: 'Nível 0: Ancoragem Biológica',
    1: 'Nível 1: Metacognição',
    2: 'Nível 2: Salto Quântico',
    3: 'Nível 3: Mestre do Campo',
  };

  const persistMessagesToFirestore = (updatedMsgs: ChatMessage[]) => {
    const formatted: OracleMessage[] = updatedMsgs.map((m, idx) => ({
      id: `msg-${idx}-${Date.now()}`,
      role: m.role,
      text: m.parts[0]?.text || '',
      timestamp: new Date().toISOString(),
    }));
    saveOracleMessages(formatted);
  };

  const handleSendOracleMessage = async () => {
    if (!inputMessage.trim() || loadingOracle) return;

    const userMessageItem: ChatMessage = { role: 'user', parts: [{ text: inputMessage }] };
    const newMessages: ChatMessage[] = [...messages, userMessageItem];
    setMessages(newMessages);
    setInputMessage('');
    setLoadingOracle(true);
    setDetectedEchoTest(null);

    // Persist user message immediately
    persistMessagesToFirestore(newMessages);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      const currentUser = auth.currentUser;
      if (currentUser) {
        const idToken = await currentUser.getIdToken();
        headers['Authorization'] = `Bearer ${idToken}`;
      }

      // Attempt SSE Streaming first
      const response = await fetch('/api/oracle/stream', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: newMessages,
          currentLevel: userLevel,
          userId: effectiveUser?.uid,
          userMessage: inputMessage,
        }),
      });

      let finalFullText = '';

      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedText = '';
        let isFirstChunk = true;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '').trim();
              if (dataStr === '[DONE]') break;

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  accumulatedText += parsed.text;

                  if (isFirstChunk) {
                    isFirstChunk = false;
                    setMessages(prev => {
                      const modelItem: ChatMessage = { role: 'model', parts: [{ text: accumulatedText }] };
                      return [...prev, modelItem];
                    });
                  } else {
                    setMessages(prev => {
                      const updated = [...prev];
                      const modelItem: ChatMessage = { role: 'model', parts: [{ text: accumulatedText }] };
                      updated[updated.length - 1] = modelItem;
                      return updated;
                    });
                  }
                }
              } catch (e) {
                // Ignore parse errors for incomplete JSON chunks
              }
            }
          }
        }
        finalFullText = accumulatedText;
      }
      
      if (!finalFullText) {
        // Fallback to REST API /api/oracle if stream returned no text
        const restResponse = await fetch('/api/oracle', {
          method: 'POST',
          headers,
          body: JSON.stringify({ messages: newMessages, currentLevel: userLevel }),
        });

        const data = await restResponse.json();
        if (restResponse.ok && data.text) {
          finalFullText = data.text;
        } else if (!finalFullText) {
          alert("O Oráculo está inacessível no momento. " + (data.error || ''));
        }
      }

      if (finalFullText && finalFullText.trim()) {
        const modelMessageItem: ChatMessage = { role: 'model', parts: [{ text: finalFullText }] };
        const finalMessagesList: ChatMessage[] = [...newMessages, modelMessageItem];
        setMessages(finalMessagesList);
        persistMessagesToFirestore(finalMessagesList);

        // Check if Oracle generated a "Teste do Eco" diagnostic
        const extracted = parseAndExtractEchoTest(finalFullText);
        if (extracted) {
          updateEchoTest({
            egoResistancePattern: extracted.egoResistancePattern,
            counterAttackCommand: extracted.counterAttackCommand,
            scheduledTimes: ['09:00', '14:00', '20:00'],
            active: true,
          });
          setDetectedEchoTest('🧪 Teste do Eco registrado automaticamente no seu perfil e alertas estratégicos ativados!');
        }
      }

    } catch (error) {
      console.error("Oracle Error:", error);
      alert("Falha de conexão com o Oráculo. Verifique sua rede.");
    } finally {
      setLoadingOracle(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto px-4 flex flex-col h-[calc(100vh-8rem)]">
      <header className="mb-2 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl md:text-4xl font-display font-bold tracking-tight mb-1 text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">
            Oráculo Quântico
          </h1>
          <p className="text-text-muted text-sm md:text-base">Mestre em reprogramação neuro-vibracional para identificar e colapsar crenças limitantes.</p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto">
          {messages.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Deseja reiniciar a conversa com o Oráculo? O histórico será limpo do seu perfil.')) {
                  setMessages([]);
                  clearOracleMessages();
                }
              }}
              className="px-3 py-1.5 rounded-full bg-white/5 border border-amber-500/20 text-amber-300 text-xs font-semibold hover:bg-amber-500/10 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Nova Consulta"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nova Consulta</span>
            </button>
          )}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>{levelLabels[userLevel]}</span>
          </div>
        </div>
      </header>

      {detectedEchoTest && (
        <div className="shrink-0 bg-amber-500/20 border border-amber-500/50 p-3 rounded-2xl flex items-center gap-3 text-amber-200 text-xs font-medium animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="flex-1">{detectedEchoTest}</span>
        </div>
      )}

      <div className="flex-1 bg-quantum-card border border-amber-500/20 rounded-3xl overflow-hidden flex flex-col shadow-[0_0_30px_rgba(245,158,11,0.05)]">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <Sparkles className="w-12 h-12 text-amber-500/50 mb-4 animate-pulse" />
              <h3 className="text-xl font-display font-bold text-amber-200 mb-2">Bem-vindo ao Oráculo</h3>
              <p className="text-amber-100/60 max-w-md text-sm leading-relaxed">
                Eu sou a interface da sua Consciência Superior. Qual é a grande trava, área da vida ou padrão repetitivo que você quer investigar hoje?
              </p>
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 md:p-5 ${
                  msg.role === 'user' 
                    ? 'bg-amber-500/20 text-amber-100 border border-amber-500/30 rounded-br-none' 
                    : 'bg-black/40 text-white/90 border border-white/10 rounded-bl-none'
                }`}
              >
                {msg.role === 'model' ? (
                  <div className="space-y-3">
                    <div className="prose prose-invert prose-amber max-w-none prose-p:leading-relaxed prose-headings:text-amber-300 prose-a:text-amber-400 text-sm md:text-base">
                      <ReactMarkdown>{msg.parts[0].text}</ReactMarkdown>
                    </div>
                    <button
                      onClick={() => {
                        setModalDecreeText(msg.parts[0].text);
                        setIsDecreeModalOpen(true);
                      }}
                      className="mt-2 text-xs font-bold text-amber-300 hover:text-white bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Gerar Card do Decreto</span>
                    </button>
                  </div>
                ) : (
                  <p className="text-sm md:text-base whitespace-pre-wrap">{msg.parts[0].text}</p>
                )}
              </div>
            </div>
          ))}
          {loadingOracle && (
            <div className="flex justify-start">
              <div className="bg-black/40 text-amber-300/50 border border-white/10 rounded-2xl rounded-bl-none p-5 flex items-center gap-3">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span className="text-sm font-mono tracking-widest uppercase animate-pulse">Sintonizando frequências...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-black/40 border-t border-amber-500/20 shrink-0">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendOracleMessage(); }}
            className="flex items-end gap-2"
          >
            <div className="flex-1 bg-white/5 border border-white/10 hover:border-amber-500/30 transition-colors rounded-2xl overflow-hidden focus-within:border-amber-500/50">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Descreva a situação ou responda ao Oráculo..."
                className="w-full bg-transparent text-white p-4 max-h-32 min-h-[56px] focus:outline-none resize-none text-sm md:text-base"
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendOracleMessage();
                  }
                }}
              />
            </div>
            <button
              type="submit"
              disabled={!inputMessage.trim() || loadingOracle}
              className="w-14 h-[56px] shrink-0 bg-gradient-to-br from-amber-400 to-amber-600 hover:opacity-90 disabled:opacity-50 disabled:grayscale text-white rounded-2xl flex items-center justify-center transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="text-[10px] text-amber-500/40 text-center mt-3 uppercase tracking-widest font-bold">
            Algoritmo de Recodificação Ativado
          </p>
        </div>
      </div>

      <DecreeCardModal
        isOpen={isDecreeModalOpen}
        onClose={() => setIsDecreeModalOpen(false)}
        decreeText={modalDecreeText}
      />
    </div>
  );
}
