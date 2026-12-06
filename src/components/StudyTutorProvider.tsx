"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface ChatSource {
  id: string;
  name: string;
  href: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
}

interface StudyTutorContextValue {
  isOpen: boolean;
  openTutor: () => void;
  closeTutor: () => void;
  toggleTutor: () => void;
  messages: ChatMessage[];
  isStreaming: boolean;
  error: string | null;
  interactionId: string | null;
  sendMessage: (rawText: string) => Promise<void>;
  askTutor: (rawText: string) => void;
  resetChat: () => void;
}

const StudyTutorContext = createContext<StudyTutorContextValue | null>(null);
const OPEN_STORAGE_KEY = "cdahub:tutor-open";

export function StudyTutorProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [interactionId, setInteractionId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(OPEN_STORAGE_KEY);
      if (saved === "true") {
        setIsOpen(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const persistOpen = (next: boolean) => {
    setIsOpen(next);
    try {
      window.localStorage.setItem(OPEN_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage restrictions
    }
  };

  const openTutor = () => persistOpen(true);
  const closeTutor = () => persistOpen(false);
  const toggleTutor = () => persistOpen(!isOpen);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    setError(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed
    };
    const assistantMsgId = `a-${Date.now()}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      sources: []
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          previousInteractionId: interactionId
        })
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || `Request failed (${res.status})`);
      }

      if (!res.body) {
        throw new Error("Empty response stream from /api/chat.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as {
            type: "meta" | "delta" | "error" | "done";
            interactionId?: string | null;
            sources?: ChatSource[];
            text?: string;
            message?: string;
          };

          if (event.type === "meta") {
            if (event.interactionId) {
              setInteractionId(event.interactionId);
            }
            if (event.sources && event.sources.length > 0) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, sources: event.sources } : m
                )
              );
            }
          } else if (event.type === "delta" && event.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: m.content + event.text } : m
              )
            );
          } else if (event.type === "error") {
            throw new Error(event.message || "Streaming error.");
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to reach Study Tutor.";
      setError(msg);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && m.content.trim() === ""))
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const resetChat = () => {
    if (isStreaming) return;
    setMessages([]);
    setInteractionId(null);
    setError(null);
  };

  const askTutor = (rawText: string) => {
    persistOpen(true);
    void sendMessage(rawText);
  };

  return (
    <StudyTutorContext.Provider
      value={{
        isOpen,
        openTutor,
        closeTutor,
        toggleTutor,
        messages,
        isStreaming,
        error,
        interactionId,
        sendMessage,
        askTutor,
        resetChat
      }}
    >
      {children}
    </StudyTutorContext.Provider>
  );
}

export function useStudyTutor() {
  const ctx = useContext(StudyTutorContext);
  if (!ctx) {
    throw new Error("useStudyTutor must be used within StudyTutorProvider");
  }
  return ctx;
}
