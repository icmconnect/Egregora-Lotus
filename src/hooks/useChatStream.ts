/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { auth } from '../lib/firebase';
import { sanitizeUserInput } from '../lib/sanitize';

export interface ChatMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

export interface UseChatStreamOptions {
  streamUrl: string;
  restUrl: string;
  initialMessages?: { role: 'user' | 'model'; text: string }[];
  onPersist?: (messages: ChatMessage[]) => void;
  onResponseComplete?: (fullText: string) => void;
  extraBodyParams?: Record<string, any>;
}

export function useChatStream({
  streamUrl,
  restUrl,
  initialMessages = [],
  onPersist,
  onResponseComplete,
  extraBodyParams = {},
}: UseChatStreamOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return initialMessages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));
  });
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isStreamingRef = useRef(false);

  // Sync external messages when not streaming
  useEffect(() => {
    if (isStreamingRef.current) return;
    if (initialMessages && initialMessages.length > 0) {
      setMessages(initialMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      })));
    }
  }, [initialMessages.length]);

  // Scroll to bottom smoothly when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = useCallback(async (customText?: string) => {
    const rawText = customText !== undefined ? customText : inputMessage;
    const sanitized = sanitizeUserInput(rawText, 4000);
    if (!sanitized || loading) return;

    const userMessageItem: ChatMessage = { role: 'user', parts: [{ text: sanitized }] };
    const currentMessages: ChatMessage[] = [...messages, userMessageItem];
    
    setMessages(currentMessages);
    setInputMessage('');
    setLoading(true);
    setError(null);
    isStreamingRef.current = true;

    if (onPersist) {
      onPersist(currentMessages);
    }

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      const currentUser = auth.currentUser;
      if (currentUser) {
        const idToken = await currentUser.getIdToken();
        headers['Authorization'] = `Bearer ${idToken}`;
      }

      let finalFullText = '';

      // 1. Attempt SSE Streaming
      try {
        const response = await fetch(streamUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            messages: currentMessages,
            userMessage: sanitized,
            ...extraBodyParams,
          }),
        });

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
                  if (parsed.error) {
                    throw new Error(parsed.error);
                  }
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
                } catch {
                  // Partial JSON chunk or parsing edge case
                }
              }
            }
          }
          finalFullText = accumulatedText;
        }
      } catch (streamErr: any) {
        console.warn('Streaming failed, attempting REST fallback:', streamErr?.message);
      }

      // 2. REST Fallback if streaming failed or returned empty text
      if (!finalFullText || !finalFullText.trim()) {
        const restResponse = await fetch(restUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            messages: currentMessages,
            userMessage: sanitized,
            ...extraBodyParams,
          }),
        });

        const data = await restResponse.json();
        if (restResponse.ok && data.text) {
          finalFullText = data.text;
        } else {
          throw new Error(data.error || 'Falha ao processar resposta do servidor.');
        }
      }

      if (finalFullText && finalFullText.trim()) {
        const modelMessageItem: ChatMessage = { role: 'model', parts: [{ text: finalFullText }] };
        const finalMessagesList: ChatMessage[] = [...currentMessages, modelMessageItem];
        setMessages(finalMessagesList);
        if (onPersist) {
          onPersist(finalMessagesList);
        }
        if (onResponseComplete) {
          onResponseComplete(finalFullText);
        }
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setError(err?.message || 'Erro de conexão com o portal de inteligência.');
    } finally {
      setLoading(false);
      isStreamingRef.current = false;
    }
  }, [inputMessage, messages, loading, streamUrl, restUrl, extraBodyParams, onPersist, onResponseComplete]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
    setInputMessage('');
  }, []);

  return {
    messages,
    setMessages,
    inputMessage,
    setInputMessage,
    loading,
    error,
    sendMessage,
    clearChat,
    messagesEndRef,
  };
}
