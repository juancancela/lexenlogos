import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Bot, User, Loader2 } from 'lucide-react';
import { useAIStore } from '@/stores/aiStore';
import { useDocumentStore } from '@/stores/documentStore';
import { cn } from '@/lib/utils';

export function AIChatPanel() {
  const { messages, isStreaming, sendMessage } = useAIStore();
  const { activeDocument } = useDocumentStore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    await sendMessage(text);
  };

  if (!activeDocument) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6 text-center">
        <MessageSquare size={20} className="text-[var(--text-secondary)] opacity-40 mb-2" />
        <p className="text-xs text-[var(--text-secondary)]">Open a document to start chatting</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-3 pb-2 space-y-2 min-h-0">
        {messages.length === 0 && (
          <p className="text-[10px] text-[var(--text-secondary)] text-center py-4 opacity-60">
            Ask the AI about your document...
          </p>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'rounded-lg px-3 py-2 text-xs leading-relaxed',
              msg.role === 'user'
                ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] ml-4'
                : msg.role === 'system'
                  ? 'bg-red-500/10 text-red-400 text-[10px]'
                  : 'bg-[var(--accent-soft)] text-[var(--text-primary)] mr-4',
            )}
          >
            <div className="flex items-center gap-1.5 mb-1 opacity-60">
              {msg.role === 'user' ? <User size={10} /> : <Bot size={10} />}
              <span className="text-[10px] font-medium">
                {msg.role === 'user' ? 'You' : msg.role === 'system' ? 'System' : 'AI'}
              </span>
            </div>
            <p className="whitespace-pre-wrap">{msg.content}</p>
            {msg.actionable && msg.actionLabel && (
              <button className="mt-1.5 px-2 py-1 rounded text-[10px] font-medium bg-[var(--accent)] text-white hover:opacity-90 transition-opacity">
                {msg.actionLabel}
              </button>
            )}
          </div>
        ))}

        {isStreaming && (
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-secondary)]">
            <Loader2 size={12} className="animate-spin" />
            Thinking...
          </div>
        )}
      </div>

      <div className="px-3 pb-3 pt-1 flex-shrink-0">
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-editor)] px-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Ask about your document..."
            disabled={isStreaming}
            className="flex-1 bg-transparent py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] placeholder:opacity-50 focus:outline-none disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={isStreaming || !input.trim()}
            className="p-1.5 rounded-md text-[var(--accent)] hover:bg-[var(--accent-soft)] disabled:opacity-30 transition-colors"
            title="Send"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
