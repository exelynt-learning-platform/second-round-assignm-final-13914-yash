'use client';

import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/lib/store';
import { sendMessageThunk } from '@/features/chat/chatThunks';
import { selectLoading, selectError } from '@/features/chat/chatSelectors';
import { clearError } from '@/features/chat/chatSlice';
import { X, Paperclip, ArrowUp, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export function ChatInput({ isFloating = false }: { isFloating?: boolean }) {
  interface AttachedFile {
    name: string;
    content: string;
    type: string;
  }

  const [input,          setInput]          = useState('');
  const [attachedFile,   setAttachedFile]   = useState<AttachedFile | null>(null);
  const dispatch     = useDispatch<AppDispatch>();
  const loading      = useSelector(selectLoading);
  const error        = useSelector(selectError);
  const textareaRef  = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ── File attach ──────────────────────────────── */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      const type = file.name.split('.').pop()?.toUpperCase() || 'FILE';
      setAttachedFile({ name: file.name, content, type });
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = () => setAttachedFile(null);

  /* ── Submit ───────────────────────────────────── */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasInput = input.trim().length > 0;
    const hasFile = !!attachedFile;

    if ((!hasInput && !hasFile) || loading) return;

    setInput('');
    setAttachedFile(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    
    dispatch(sendMessageThunk({ 
      content: input.trim(), 
      fileMetadata: attachedFile || undefined 
    }));
  };

  /* Auto-resize textarea */
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const canSend = (input.trim().length > 0 || !!attachedFile) && !loading;

  return (
    <div className="w-full relative">
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute bottom-full mb-2 left-0 right-0 flex items-center justify-between text-[11px] font-bold"
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(239,68,68,0.3)',
              background: 'rgba(239,68,68,0.06)',
              color: '#f87171',
            }}
          >
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span className="truncate">{error}</span>
            </div>
            <button
              onClick={() => dispatch(clearError())}
              className="ml-4 transition-opacity hover:opacity-70 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <form
        onSubmit={handleSubmit}
        className="relative corner-accent"
        style={{
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-surface)',
          transition: 'all 0.2s var(--ease-out)',
        }}
      >
        {/* File Attachment Chip Component */}
        <AnimatePresence>
          {attachedFile && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="px-4 pt-4"
            >
              <div
                className="flex items-center gap-3 w-fit"
                style={{
                  padding: '6px 12px 6px 6px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                {/* Icon Circle */}
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <Paperclip className="w-4 h-4 text-white opacity-60" />
                </div>
                {/* Text Info */}
                <div className="flex flex-col">
                  <span className="text-[12px] font-bold text-white leading-none mb-1">
                    {attachedFile.name}
                  </span>
                  <span className="text-[10px] text-white opacity-50 uppercase font-mono">
                    {attachedFile.type}
                  </span>
                </div>
                {/* Remove Button */}
                <button
                  type="button"
                  onClick={removeFile}
                  className="ml-2 p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-white opacity-40 hover:opacity-100" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-start gap-3 px-4 pt-4 pb-3">
          <textarea
            ref={textareaRef}
            rows={1}
            placeholder="Ask anything…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            className="flex-1 bg-transparent text-[14px] font-medium resize-none outline-none leading-relaxed min-h-[24px] max-h-[180px]"
            style={{
              color: 'var(--text-primary)',
              caretColor: '#ffffff',
              fontFamily: 'var(--font-sans)',
            }}
          />
        </div>

        {/* Action bar */}
        <div
          className="flex items-center justify-between px-4 pb-3"
          style={{ borderTop: '1px solid var(--border-ghost)', paddingTop: 8 }}
        >
          {/* Left tools */}
          <div className="flex items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept=".txt,.md,.js,.ts,.tsx,.json,.css,.html"
            />
            <IconBtn
              title="Attach file"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="w-4 h-4" />
            </IconBtn>
          </div>

          {/* Send button */}
          <button
            type="submit"
            disabled={!canSend}
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-150 active:scale-95"
            style={{
              padding: '7px 16px',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-mono)',
              ...(canSend
                ? {
                    background: 'var(--accent)',
                    color: '#080808',
                    boxShadow: '0 4px 16px var(--accent-glow)',
                  }
                : {
                    background: 'var(--bg-raised)',
                    color: 'var(--text-ghost)',
                    cursor: 'not-allowed',
                    border: '1px solid var(--border-ghost)',
                  }),
            }}
          >
            {loading ? (
              <>
                <span className="hidden sm:block">Sending</span>
                <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2.5} />
              </>
            ) : (
              <>
                <span className="hidden sm:block">Send</span>
                <ArrowUp className="w-3.5 h-3.5" strokeWidth={2.5} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Hint line */}
      <p
        className="text-center mt-2 text-[9px] font-medium uppercase tracking-[0.12em]"
        style={{ color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}
      >
        ↵ Enter to send · Shift+↵ new line
      </p>
    </div>
  );
}

/* ─── Icon button helper ──────────────────────────────── */
function IconBtn({
  children,
  title,
  onClick,
  active = false,
}: {
  children: React.ReactNode;
  title: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="flex items-center justify-center transition-colors duration-150 active:scale-90"
      style={{
        width: 30,
        height: 30,
        borderRadius: 'var(--radius-sm)',
        border: active ? '1px solid var(--accent-border)' : '1px solid transparent',
        background: active ? 'var(--accent-muted)' : 'transparent',
        color: active ? 'var(--accent)' : 'var(--text-muted)',
      }}
      onMouseEnter={(e) => {
        const btn = e.currentTarget as HTMLButtonElement;
        if (!active) {
          btn.style.background = 'var(--bg-raised)';
          btn.style.color = 'var(--text-secondary)';
        }
      }}
      onMouseLeave={(e) => {
        const btn = e.currentTarget as HTMLButtonElement;
        if (!active) {
          btn.style.background = 'transparent';
          btn.style.color = 'var(--text-muted)';
        }
      }}
    >
      {children}
    </button>
  );
}
