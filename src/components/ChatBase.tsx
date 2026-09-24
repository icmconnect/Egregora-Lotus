/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Send, Sparkles, Trash2, AlertCircle, LucideIcon, Bot, User, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../hooks/useChatStream';

export type ChatTheme = 'cyan' | 'amber' | 'emerald' | 'purple';

export interface PromptChip {
  label: string;
  prompt: string;
}

export interface ChatBaseProps {
  title: string;
  subtitle: string;
  badge?: string;
  icon: LucideIcon;
  theme?: ChatTheme;
  messages: ChatMessage[];
  inputMessage: string;
  setInputMessage: (text: string) => void;
  loading: boolean;
  error: string | null;
  onSendMessage: (text?: string) => void;
  onClearChat: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  promptChips?: PromptChip[];
  welcomeMessage?: string;
  extraHeaderActions?: React.ReactNode;
  renderExtraMessageActions?: (msg: ChatMessage, index: number) => React.ReactNode;
}

export default function ChatBase({
  title,
  subtitle,
  badge,
  icon: Icon,
  theme = 'cyan',
  messages,
  inputMessage,
  setInputMessage,
  loading,
  error,
  onSendMessage,
  onClearChat,
  messagesEndRef,
  promptChips = [],
  welcomeMessage,
  extraHeaderActions,
  renderExtraMessageActions,
}: ChatBaseProps) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Theme styling helpers
  const themeStyles = {
    cyan: {
      badge: 'bg-gold-amber/10 border-gold-amber/30 text-gold-amber',
      iconBg: 'bg-gold-amber/20 border-gold-amber/40 text-gold-amber',
      userBubble: 'bg-gradient-to-r from-gold-amber/25 to-blue-600/25 border-gold-amber/40 text-text-main',
      sendBtn: 'bg-gold-amber hover:bg-cyan-300 text-quantum-bg shadow-[0_0_15px_rgba(0,242,254,0.3)]',
      chipHover: 'hover:border-gold-amber/50 hover:bg-gold-amber/10 text-gold-amber',
      focusRing: 'focus:border-gold-amber',
      accentText: 'text-gold-amber',
      glow: 'shadow-[0_0_30px_rgba(0,242,254,0.1)]',
    },
    amber: {
      badge: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      iconBg: 'bg-amber-500/20 border-amber-500/40 text-amber-400',
      userBubble: 'bg-gradient-to-r from-amber-500/25 to-yellow-600/25 border-amber-500/40 text-text-main',
      sendBtn: 'bg-amber-400 hover:bg-amber-300 text-quantum-bg shadow-[0_0_15px_rgba(251,191,36,0.3)]',
      chipHover: 'hover:border-amber-400/50 hover:bg-amber-400/10 text-amber-400',
      focusRing: 'focus:border-amber-400',
      accentText: 'text-amber-400',
      glow: 'shadow-[0_0_30px_rgba(251,191,36,0.1)]',
    },
    emerald: {
      badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      iconBg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
      userBubble: 'bg-gradient-to-r from-emerald-500/25 to-teal-600/25 border-emerald-500/40 text-text-main',
      sendBtn: 'bg-emerald-400 hover:bg-emerald-300 text-quantum-bg shadow-[0_0_15px_rgba(52,211,153,0.3)]',
      chipHover: 'hover:border-emerald-400/50 hover:bg-emerald-400/10 text-emerald-400',
      focusRing: 'focus:border-emerald-400',
      accentText: 'text-emerald-400',
      glow: 'shadow-[0_0_30px_rgba(52,211,153,0.1)]',
    },
    purple: {
      badge: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
      iconBg: 'bg-purple-500/20 border-purple-500/40 text-purple-400',
      userBubble: 'bg-gradient-to-r from-purple-500/25 to-indigo-600/25 border-purple-500/40 text-text-main',
      sendBtn: 'bg-purple-400 hover:bg-purple-300 text-quantum-bg shadow-[0_0_15px_rgba(192,132,252,0.3)]',
      chipHover: 'hover:border-purple-400/50 hover:bg-purple-400/10 text-purple-400',
      focusRing: 'focus:border-purple-400',
      accentText: 'text-purple-400',
      glow: 'shadow-[0_0_30px_rgba(192,132,252,0.1)]',
    },
  }[theme];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  const handleClear = () => {
    onClearChat();
    setShowClearConfirm(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[920px] bg-quantum-card border border-quantum-border rounded-3xl overflow-hidden shadow-2xl relative">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-quantum-border bg-quantum-bg/70 backdrop-blur-md flex items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`p-2.5 sm:p-3 rounded-2xl border ${themeStyles.iconBg} shrink-0`}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold text-text-main tracking-tight truncate">{title}</h1>
              {badge && (
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${themeStyles.badge}`}>
                  {badge}
                </span>
              )}
            </div>
            <p className="text-xs text-text-muted truncate mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {extraHeaderActions}
          {messages.length > 0 && (
            <div className="relative">
              {showClearConfirm ? (
                <div className="flex items-center gap-1.5 bg-red-950/80 border border-red-500/40 p-1 rounded-xl animate-in fade-in zoom-in duration-200">
                  <span className="text-[11px] text-red-300 font-medium px-1">Limpar?</span>
                  <button
                    onClick={handleClear}
                    className="text-[11px] bg-red-600 hover:bg-red-500 text-white font-bold px-2 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Sim
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="text-[11px] bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border px-2 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="p-2 text-text-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl border border-transparent hover:border-red-500/20 transition-all text-xs flex items-center gap-1.5 cursor-pointer"
                  title="Limpar Histórico"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Nova Consulta</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Messages Scrollable Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto p-4 animate-in fade-in duration-300">
            <div className={`p-4 rounded-3xl border mb-4 ${themeStyles.iconBg} ${themeStyles.glow}`}>
              <Icon className="w-8 h-8 sm:w-10 sm:h-10 animate-pulse" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-main mb-2">{title}</h2>
            <p className="text-sm text-text-muted leading-relaxed mb-6">
              {welcomeMessage || subtitle}
            </p>

            {promptChips.length > 0 && (
              <div className="w-full space-y-2">
                <p className="text-xs uppercase tracking-wider text-text-muted font-bold mb-2">Sugestões de Início Rápido</p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-2 justify-center">
                  {promptChips.map((chip, i) => (
                    <button
                      key={i}
                      onClick={() => onSendMessage(chip.prompt)}
                      className={`text-xs px-3.5 py-2 rounded-xl bg-quantum-bg/80 border border-quantum-border text-left transition-all cursor-pointer ${themeStyles.chipHover}`}
                    >
                      <Sparkles className="w-3.5 h-3.5 inline mr-1.5 opacity-70" />
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              const textContent = msg.parts?.[0]?.text || '';

              return (
                <div
                  key={index}
                  className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in duration-200`}
                >
                  {!isUser && (
                    <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-1 ${themeStyles.iconBg}`}>
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                    <div
                      className={`p-4 sm:p-5 rounded-2xl text-sm sm:text-base leading-relaxed ${
                        isUser
                          ? `${themeStyles.userBubble} rounded-tr-sm shadow-md`
                          : 'bg-quantum-bg/90 border border-quantum-border text-text-main rounded-tl-sm shadow-lg'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap font-medium">{textContent}</p>
                      ) : (
                        <div className="prose dark:prose-invert prose-sm sm:prose-base max-w-none prose-p:leading-relaxed prose-headings:text-text-main prose-strong:text-text-main prose-p:text-text-main prose-li:text-text-main prose-ul:my-2 prose-li:my-0.5">
                          <ReactMarkdown>{textContent}</ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {renderExtraMessageActions && renderExtraMessageActions(msg, index)}
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl border border-quantum-border bg-overlay-soft flex items-center justify-center shrink-0 mt-1 text-text-main">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-3 sm:gap-4 justify-start animate-in fade-in duration-200">
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${themeStyles.iconBg}`}>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-quantum-bg/90 border border-quantum-border p-4 rounded-2xl rounded-tl-sm text-sm text-text-muted flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-current animate-ping" />
                  <span>Sintonizando campo de resposta...</span>
                </div>
              </div>
            )}
          </>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <div className="flex-1">{error}</div>
            <button
              onClick={() => onSendMessage()}
              className="text-xs font-bold underline hover:text-white shrink-0 ml-2"
            >
              Tentar novamente
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Footer */}
      <div className="p-3 sm:p-4 border-t border-quantum-border bg-quantum-bg/80 backdrop-blur-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSendMessage();
          }}
          className="flex items-end gap-2 sm:gap-3"
        >
          <div className="flex-1 relative">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua reflexão, dúvida ou resposta..."
              rows={1}
              maxLength={4000}
              className={`w-full bg-quantum-card border border-quantum-border rounded-2xl px-4 py-3 text-sm sm:text-base text-text-main placeholder-text-muted/60 focus:outline-none ${themeStyles.focusRing} transition-colors resize-none max-h-32 min-h-[48px]`}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !inputMessage.trim()}
            className={`p-3 sm:p-3.5 rounded-2xl font-bold flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed ${themeStyles.sendBtn}`}
            title="Enviar mensagem"
          >
            <Send className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
