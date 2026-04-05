"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AssistantMarkdown } from "@/components/AssistantMarkdown";
import { sendChatMessage } from "@/lib/chat-api";

type Msg = { role: "user" | "assistant"; content: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);
    try {
      const content = await sendChatMessage(text);
      setMessages((m) => [...m, { role: "assistant", content }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Request failed";
      setError(msg);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `Error: ${msg}\n\nIs movies-mcp-client running on port 8081 and movies-service on 8080?`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-zinc-800 px-6 py-4">
        <h1 className="text-lg font-semibold text-zinc-100">MCP Chat</h1>
        <p className="text-xs text-zinc-500">
          Calls <code className="text-zinc-400">movies-mcp-client</code>{" "}
          <code className="text-zinc-400">POST /api/chat</code> (Azure OpenAI +
          tools). Assistant replies render Markdown (tables, bold, etc.).
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {messages.length === 0 && (
            <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 px-6 py-12 text-center">
              <p className="text-sm text-zinc-400">
                Claude-style chat against your MCP-backed assistant. Ask about
                movies, actors, or years.
              </p>
              <p className="mt-2 text-xs text-zinc-600">
                Example: “Show all movies released in 2020.”
              </p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[min(100%,52rem)] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-orange-600/90 text-white"
                    : "border border-zinc-700 bg-[#2a2a2a] text-zinc-100"
                }`}
              >
                {msg.role === "assistant" ? (
                  <AssistantMarkdown content={msg.content} />
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-zinc-700 bg-[#2a2a2a] px-4 py-3 text-sm text-zinc-400">
                Thinking…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <p className="border-t border-zinc-800 px-6 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <div className="border-t border-zinc-800 p-4">
          <div className="mx-auto flex max-w-4xl gap-2">
            <textarea
              className="min-h-[48px] flex-1 resize-y rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-orange-600"
              rows={2}
              placeholder="Message… (Enter to send, Shift+Enter newline)"
              value={input}
              disabled={loading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <button
              type="button"
              disabled={loading || !input.trim()}
              onClick={() => void send()}
              className="self-end rounded-xl bg-orange-600 px-5 py-3 text-sm font-medium text-white hover:bg-orange-500 disabled:opacity-40"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
