/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Share2, CheckCircle2, ShieldAlert, AlertCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import DecreeCardModal from '../components/DecreeCardModal';
import ChatBase, { PromptChip } from '../components/ChatBase';
import { useChatStream, ChatMessage } from '../hooks/useChatStream';
import BackButton from '../components/BackButton';

function parseAndExtractEchoTest(text: string) {
  if (!text) return null;
  const regex = /(?:5[\.\)\s\-]*|🧪[\s]*5[\.\)\s\-]*|O Teste do Eco|Teste do Eco|Autossabotagem Prevista)([\s\S]*)/i;
  const match = text.match(regex);
  if (!match) return null;

  const sectionText = match[1].trim();
  const lines = sectionText.split('\n').map(l => l.trim()).filter(Boolean);

  let egoResistancePattern = '';
  let counterAttackCommand = '';

  for (const line of lines) {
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

export default function Oracle() {
  const { state, userLevel, effectiveUser, updateEchoTest, saveOracleMessages, clearOracleMessages } = useAppContext();
  const [detectedEchoTest, setDetectedEchoTest] = useState<string | null>(null);
  const [isDecreeModalOpen, setIsDecreeModalOpen] = useState(false);
  const [modalDecreeText, setModalDecreeText] = useState('');

  const levelLabels: Record<number, string> = {
    0: 'Nível 0: Ancoragem',
    1: 'Nível 1: Metacognição',
    2: 'Nível 2: Salto Quântico',
    3: 'Nível 3: Mestre do Campo',
  };

  const handlePersist = useCallback((messages: ChatMessage[]) => {
    const formatted = messages.map((m, idx) => ({
      id: `msg-${idx}-${Date.now()}`,
      role: m.role,
      text: m.parts[0]?.text || '',
      timestamp: new Date().toISOString(),
    }));
    saveOracleMessages(formatted);
  }, [saveOracleMessages]);

  const handleResponseComplete = useCallback((fullText: string) => {
    const extracted = parseAndExtractEchoTest(fullText);
    if (extracted) {
      updateEchoTest({
        egoResistancePattern: extracted.egoResistancePattern,
        counterAttackCommand: extracted.counterAttackCommand,
        scheduledTimes: ['09:00', '14:00', '20:00'],
        active: true,
      });
      setDetectedEchoTest('🧪 Teste do Eco registrado automaticamente no seu perfil e alertas estratégicos ativados!');
    }
  }, [updateEchoTest]);

  const initialMsgs = useMemo(() => {
    return (state.oracleMessages || []).map(m => ({
      role: m.role,
      text: m.text,
    }));
  }, [state.oracleMessages]);

  const extraBodyParams = useMemo(() => ({
    currentLevel: userLevel,
    userId: effectiveUser?.uid,
  }), [userLevel, effectiveUser?.uid]);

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
    streamUrl: '/api/oracle/stream',
    restUrl: '/api/oracle',
    initialMessages: initialMsgs,
    onPersist: handlePersist,
    onResponseComplete: handleResponseComplete,
    extraBodyParams,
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

  const handleClear = () => {
    clearChat();
    clearOracleMessages();
    setDetectedEchoTest(null);
  };

  const promptChips: PromptChip[] = [
    {
      label: 'Investigar bloqueio financeiro',
      prompt: 'Sinto um teto invisível nos meus ganhos financeiros e uma ansiedade constante com escassez.',
    },
    {
      label: 'Investigar medo de julgamento / visibilidade',
      prompt: 'Tenho medo de me expor, gravar vídeos ou cobrar o valor justo pelo meu trabalho.',
    },
    {
      label: 'Investigar insegurança em relacionamentos',
      prompt: 'Repito o mesmo padrão de dependência emocional e medo de abandono nas minhas relações.',
    },
    {
      label: 'Desprogramar autossabotagem quando tudo vai bem',
      prompt: 'Sempre que começo a ter sucesso ou estabilidade, crio um problema e volto à estaca zero.',
    },
  ];

  const renderExtraMessageActions = (msg: ChatMessage) => {
    if (msg.role !== 'model') return null;
    const text = msg.parts[0]?.text || '';

    return (
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => {
            setModalDecreeText(text);
            setIsDecreeModalOpen(true);
          }}
          className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Gerar Card do Decreto</span>
        </button>
      </div>
    );
  };

  const headerBadge = (
    <div className="flex items-center gap-2">
      <Link
        to="/app/teste-eco"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-amber/80 hover:text-gold-amber bg-gold-amber/5 hover:bg-gold-amber/10 border border-gold-amber/20 hover:border-gold-amber/40 px-3 py-1.5 rounded-lg transition-colors"
      >
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>Abrir Teste do Eco</span>
      </Link>
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
        <span>{levelLabels[userLevel] || 'Nível 0'}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <BackButton />
      {detectedEchoTest && (
        <div className="bg-amber-500/15 border border-amber-500/40 p-3.5 rounded-2xl flex items-center gap-3 text-amber-200 text-xs sm:text-sm font-medium animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="flex-1">{detectedEchoTest}</span>
        </div>
      )}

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

      <ChatBase
        title="Oráculo Quântico"
        subtitle="Mestre em reprogramação neuro-vibracional para colapsar crenças limitantes"
        badge="Recodificação Ativa"
        icon={Sparkles}
        theme="amber"
        messages={messages}
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        loading={loading}
        error={null}
        onSendMessage={sendMessage}
        onClearChat={handleClear}
        messagesEndRef={messagesEndRef}
        promptChips={promptChips}
        welcomeMessage="Eu sou a interface da sua Consciência Superior. Qual é a grande trava, área da vida ou padrão repetitivo que você quer investigar hoje?"
        extraHeaderActions={headerBadge}
        renderExtraMessageActions={renderExtraMessageActions}
      />

      <DecreeCardModal
        isOpen={isDecreeModalOpen}
        onClose={() => setIsDecreeModalOpen(false)}
        decreeText={modalDecreeText}
      />
    </div>
  );
}
