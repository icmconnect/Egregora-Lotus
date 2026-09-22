/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback } from 'react';
import { Brain, ShieldAlert, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import ChatBase, { PromptChip } from '../components/ChatBase';
import { useChatStream, ChatMessage } from '../hooks/useChatStream';
import BackButton from '../components/BackButton';

export default function Metacognition() {
  const { state, saveMetacognitionMessages, clearMetacognitionMessages, updateEchoTest } = useAppContext();

  const handlePersist = useCallback((messages: ChatMessage[]) => {
    const formatted = messages.map(m => ({
      id: crypto.randomUUID(),
      role: m.role,
      text: m.parts[0]?.text || '',
      timestamp: new Date().toISOString(),
    }));
    saveMetacognitionMessages(formatted);
  }, [saveMetacognitionMessages]);

  const initialMsgs = (state.metacognitionMessages || []).map(m => ({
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
    streamUrl: '/api/metacognition/stream',
    restUrl: '/api/metacognition',
    initialMessages: initialMsgs,
    onPersist: handlePersist,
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
    clearMetacognitionMessages();
  };

  const promptChips: PromptChip[] = [
    {
      label: 'Observar ansiedade recorrente',
      prompt: 'Quero colocar na mesa uma ansiedade recorrente sobre o futuro que não sai da minha cabeça.',
    },
    {
      label: 'Desarmar procrastinação / resistência',
      prompt: 'Estou sentindo uma forte resistência e procrastinando para agir em uma decisão importante.',
    },
    {
      label: 'Neutralizar autocrítica / culpa',
      prompt: 'Notei um padrão severo de autocrítica e julgamento interno e quero separar o Observador desse ruído.',
    },
    {
      label: 'Como sair da reatividade agora',
      prompt: 'Aconteceu algo que me desregulou emocionalmente. Como recupero o estado de presença e observação?',
    },
  ];

  // Optional action to extract insights into Echo Test
  const renderMessageActions = (msg: ChatMessage) => {
    if (msg.role !== 'model') return null;
    const text = msg.parts[0]?.text || '';

    return (
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => {
            const firstLine = text.split('\n')[0].replace(/^[^a-zA-ZÀ-ÿ0-9]+/, '');
            updateEchoTest({
              active: true,
              egoResistancePattern: firstLine.slice(0, 150),
              counterAttackCommand: 'Eu sou a Consciência Observadora, não o ruído mental.',
              scheduledTimes: ['09:00', '14:00', '20:00'],
            });
            alert('Insight ancorado no Teste do Eco do Módulo 1!');
          }}
          className="text-xs px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-medium flex items-center gap-1.5 transition-colors"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Ancorar no Teste do Eco</span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <BackButton />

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
        title="Espaço da Metacognição"
        subtitle="Desarme padrões mentais reativos e assuma o comando da Consciência Observadora"
        badge="Neurociência Prática"
        icon={Brain}
        theme="cyan"
        messages={messages}
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        loading={loading}
        error={null}
        onSendMessage={sendMessage}
        onClearChat={handleClear}
        messagesEndRef={messagesEndRef}
        promptChips={promptChips}
        welcomeMessage="O Guia Metacognitivo ajuda você a desarmar o piloto automático do cérebro. Qual situação, emoção ou pensamento repetitivo você quer colocar na mesa agora para observarmos juntos?"
        renderExtraMessageActions={renderMessageActions}
      />
    </div>
  );
}
