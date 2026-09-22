/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  Fingerprint, 
  Sparkles, 
  Target, 
  Zap, 
  Save, 
  Share2, 
  Bot, 
  LayoutGrid, 
  CheckCircle2,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import BeliefMatrixGraph from '../components/BeliefMatrixGraph';
import DecreeCardModal from '../components/DecreeCardModal';
import ChatBase, { PromptChip } from '../components/ChatBase';
import { useChatStream, ChatMessage } from '../hooks/useChatStream';
import BackButton from '../components/BackButton';

export default function Identity() {
  const { 
    state, 
    updatePersonaA, 
    updatePersonaB, 
    saveIdentityMessages, 
    clearIdentityMessages,
    saveIdentityReport
  } = useAppContext();

  const navigate = useNavigate();
  const [activeMainView, setActiveMainView] = useState<'chat' | 'matrix'>('chat');
  const [activeMatrixTab, setActiveMatrixTab] = useState<'A' | 'B'>('A');

  const [formA, setFormA] = useState(state.personaA);
  const [formB, setFormB] = useState(state.personaB);
  const [saved, setSaved] = useState(false);
  const [isDecreeModalOpen, setIsDecreeModalOpen] = useState(false);

  // Chat integration
  const handlePersistChat = useCallback((messages: ChatMessage[]) => {
    const formatted = messages.map(m => ({
      id: crypto.randomUUID(),
      role: m.role,
      text: m.parts[0]?.text || '',
      timestamp: new Date().toISOString(),
    }));
    saveIdentityMessages(formatted);
  }, [saveIdentityMessages]);

  const initialMsgs = (state.identityMessages || []).map(m => ({
    role: m.role,
    text: m.text,
  }));

  const {
    messages,
    setMessages,
    inputMessage,
    setInputMessage,
    loading,
    error,
    sendMessage,
    clearChat,
    messagesEndRef,
  } = useChatStream({
    streamUrl: '/api/identity/stream',
    restUrl: '/api/identity',
    initialMessages: initialMsgs,
    onPersist: handlePersistChat,
    onResponseComplete: (fullText) => {
      if (fullText.includes('Tabela Comparativa') || fullText.includes('Velho Eu') || fullText.includes('Novo Eu')) {
        saveIdentityReport(fullText);
      }
    }
  });

  const retryLastMessage = useCallback(() => {
    const lastUserMsg = [...messages].filter(m => m.role === 'user').pop();
    if (lastUserMsg) {
      const lastUserMsgIndex = messages.lastIndexOf(lastUserMsg);
      const newMessages = messages.slice(0, lastUserMsgIndex);
      setMessages(newMessages);
      sendMessage(lastUserMsg.parts[0].text);
    }
  }, [messages, sendMessage, setMessages]);

  const handleClearChat = () => {
    clearChat();
    clearIdentityMessages();
  };

  const handleSaveMatrix = () => {
    updatePersonaA(formA);
    updatePersonaB(formB);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const promptChips: PromptChip[] = [
    {
      label: 'Iniciar Mapeamento 4 Fases',
      prompt: 'Quero iniciar o Mapeamento da minha Identidade Frequencial para destravar um novo nível de vida.',
    },
    {
      label: 'Mapear Gargalo Financeiro / Prosperidade',
      prompt: 'Desejo mapear o meu Velho Eu na área financeira e como a Persona B pensa e sente sobre riqueza.',
    },
    {
      label: 'Mapear Relacionamentos e Autovalor',
      prompt: 'Quero mapear a assinatura eletromagnética que estou emitindo nas minhas relações e na minha autoconfiança.',
    },
    {
      label: 'Qual meu maior vício emocional atual?',
      prompt: 'Ajude-me a identificar qual estado químico ou vício emocional meu corpo está repetindo diariamente.',
    },
  ];

  const renderMessageActions = (msg: ChatMessage) => {
    if (msg.role !== 'model') return null;
    const text = msg.parts[0]?.text || '';

    return (
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => {
            saveIdentityReport(text);
            alert('Relatório de Mudança de Frequência salvo no seu perfil!');
          }}
          className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-medium flex items-center gap-1.5 transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Salvar Relatório de Identidade</span>
        </button>
        <button
          onClick={() => {
            setActiveMainView('matrix');
          }}
          className="text-xs px-2.5 py-1 rounded-lg bg-overlay-soft hover:bg-overlay-medium border border-quantum-border text-text-muted hover:text-text-main font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Ver Matriz de Crenças</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <BackButton
        onBack={() => {
          if (activeMainView === 'matrix') {
            setActiveMainView('chat');
          } else {
            navigate('/app');
          }
        }}
        label={activeMainView === 'matrix' ? 'Voltar ao Chat' : 'Voltar ao Painel'}
      />

      {error && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-bold text-text-main mb-1">O campo está com alta demanda.</p>
            <p className="text-xs text-text-muted mb-3">Toque para tentar novamente. Isso geralmente se resolve em alguns segundos.</p>
            <button
              onClick={retryLastMessage}
              className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold rounded-xl transition-all"
            >
              Tentar Novamente
            </button>
          </div>
        </div>
      )}

      {/* Top View Selector */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-quantum-card border border-quantum-border p-2 rounded-2xl">
        <div className="flex p-1 bg-quantum-bg rounded-xl border border-quantum-border w-full sm:w-auto">
          <button
            onClick={() => setActiveMainView('chat')}
            className={cn(
              "flex-1 sm:flex-none px-5 py-2 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer",
              activeMainView === 'chat'
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm"
                : "text-text-muted hover:text-text-main"
            )}
          >
            <Bot className="w-4 h-4" /> Mapeador IA (Joe Dispenza)
          </button>
          <button
            onClick={() => setActiveMainView('matrix')}
            className={cn(
              "flex-1 sm:flex-none px-5 py-2 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer",
              activeMainView === 'matrix'
                ? "bg-gold-amber/20 text-gold-amber border border-gold-amber/40 shadow-sm"
                : "text-text-muted hover:text-text-main"
            )}
          >
            <LayoutGrid className="w-4 h-4" /> Matriz & Grafo Frequencial
          </button>
        </div>

        {activeMainView === 'matrix' && (
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setIsDecreeModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gold-amber/15 text-gold-amber border border-gold-amber/30 hover:bg-gold-amber/25 rounded-xl transition-all font-bold text-xs cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Card do Decreto</span>
            </button>
            <button
              onClick={handleSaveMatrix}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 rounded-xl transition-all font-bold text-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saved ? 'Salvo!' : 'Salvar Matriz'}</span>
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {activeMainView === 'chat' ? (
          <motion.div
            key="chat-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ChatBase
              title="Mapeamento de Identidade Frequencial"
              subtitle="Leitura sem filtros do Velho Eu (Persona A) e ancoragem do Novo Eu (Persona B)"
              badge="Dr. Joe Dispenza Engine"
              icon={Fingerprint}
              theme="emerald"
              messages={messages}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              loading={loading}
              error={null}
              onSendMessage={sendMessage}
              onClearChat={handleClearChat}
              messagesEndRef={messagesEndRef}
              promptChips={promptChips}
              welcomeMessage="Para sintonizar uma nova realidade, precisamos primeiro olhar sem filtros para a personalidade que a está criando hoje. Qual é a realidade ou objetivo específico que você deseja manifestar agora?"
              renderExtraMessageActions={renderMessageActions}
            />
          </motion.div>
        ) : (
          <motion.div
            key="matrix-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Interactive Belief Matrix Graph */}
            <BeliefMatrixGraph />

            {/* Persona A / B Tabs */}
            <div className="flex p-1 bg-quantum-card rounded-2xl border border-quantum-border w-full md:w-max">
              <button
                onClick={() => setActiveMatrixTab('A')}
                className={cn(
                  "flex-1 md:w-52 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer",
                  activeMatrixTab === 'A' ? "bg-overlay-medium text-text-main shadow-sm" : "text-text-muted hover:text-text-main"
                )}
              >
                <Target className="w-4 h-4 text-red-400" /> Velho Eu (Persona A)
              </button>
              <button
                onClick={() => setActiveMatrixTab('B')}
                className={cn(
                  "flex-1 md:w-56 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer",
                  activeMatrixTab === 'B' ? "bg-gradient-to-r from-gold-amber/20 to-emerald-500/20 text-gold-amber border border-gold-amber/30 shadow-sm" : "text-text-muted hover:text-gold-amber/80"
                )}
              >
                <Zap className="w-4 h-4 text-gold-amber" /> Novo Eu (Persona B)
              </button>
            </div>

            {/* Form Area */}
            <div className="relative">
              {activeMatrixTab === 'A' ? (
                <div className="space-y-5 bg-quantum-card border border-quantum-border p-5 sm:p-6 rounded-3xl">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-400">
                    <Target className="w-4 h-4" />
                    <span>Configuração do Velho Eu (Loop do Passado)</span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Narrativa da Persona A</label>
                    <textarea
                      value={formA.narrative || ''}
                      onChange={(e) => setFormA({ ...formA, narrative: e.target.value })}
                      className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3.5 text-sm text-text-main focus:outline-none focus:border-red-400/60"
                      rows={3}
                      placeholder="Como é a história que o Velho Eu conta sobre si mesmo?"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Pensamentos (Sinal Elétrico)</label>
                      <textarea
                        value={formA.thoughts || ''}
                        onChange={(e) => setFormA({ ...formA, thoughts: e.target.value })}
                        className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3 text-sm text-text-main focus:outline-none focus:border-red-400/60"
                        rows={3}
                        placeholder="Ex: É difícil demais, não vai dar certo..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Emoções Viciadas (Sinal Magnético)</label>
                      <textarea
                        value={formA.feelings || ''}
                        onChange={(e) => setFormA({ ...formA, feelings: e.target.value })}
                        className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3 text-sm text-text-main focus:outline-none focus:border-red-400/60"
                        rows={3}
                        placeholder="Ex: Ansiedade, escassez, frustração..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Comportamentos no Piloto Automático</label>
                      <textarea
                        value={formA.behaviors || ''}
                        onChange={(e) => setFormA({ ...formA, behaviors: e.target.value })}
                        className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3 text-sm text-text-main focus:outline-none focus:border-red-400/60"
                        rows={3}
                        placeholder="Ex: Procrastinar, evitar conversas difíceis..."
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5 bg-quantum-card border border-quantum-border p-5 sm:p-6 rounded-3xl">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-amber">
                    <Zap className="w-4 h-4" />
                    <span>Configuração do Novo Eu (Assinatura de Abundância)</span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Narrativa da Persona B (Eu Realizado)</label>
                    <textarea
                      value={formB.narrative || ''}
                      onChange={(e) => setFormB({ ...formB, narrative: e.target.value })}
                      className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3.5 text-sm text-text-main focus:outline-none focus:border-gold-amber"
                      rows={3}
                      placeholder="Como é a história do seu Eu Quântico de Abundância?"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Novos Pensamentos Alinhados</label>
                      <textarea
                        value={formB.thoughts || ''}
                        onChange={(e) => setFormB({ ...formB, thoughts: e.target.value })}
                        className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3 text-sm text-text-main focus:outline-none focus:border-gold-amber"
                        rows={3}
                        placeholder="Ex: Eu crio a minha realidade com clareza..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Emoções Elevadas Sustentadas</label>
                      <textarea
                        value={formB.feelings || ''}
                        onChange={(e) => setFormB({ ...formB, feelings: e.target.value })}
                        className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3 text-sm text-text-main focus:outline-none focus:border-gold-amber"
                        rows={3}
                        placeholder="Ex: Gratidão profunda, certeza, liberdade..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-text-muted mb-1.5">Novas Ações Conscientes</label>
                      <textarea
                        value={formB.behaviors || ''}
                        onChange={(e) => setFormB({ ...formB, behaviors: e.target.value })}
                        className="w-full bg-quantum-bg border border-quantum-border rounded-2xl p-3 text-sm text-text-main focus:outline-none focus:border-gold-amber"
                        rows={3}
                        placeholder="Ex: Focar no essencial, agir com presença..."
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DecreeCardModal 
        isOpen={isDecreeModalOpen}
        onClose={() => setIsDecreeModalOpen(false)}
        personaB={state.personaB}
      />
    </div>
  );
}
