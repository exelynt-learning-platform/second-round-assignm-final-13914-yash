'use client';

import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectMessages, selectLoading, selectActiveView } from '@/features/chat/chatSelectors';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { motion, AnimatePresence } from 'framer-motion';
import { AppDispatch } from '@/lib/store';
import { retryMessageThunk } from '@/features/chat/chatThunks';
import { Archive, Book, Terminal, Zap, ChevronDown, Loader2 } from 'lucide-react';

export function ChatWindow() {
  const messages   = useSelector(selectMessages);
  const loading    = useSelector(selectLoading);
  const activeView = useSelector(selectActiveView);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollRef  = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<AppDispatch>();

  const lastId      = messages.at(-1)?.id;
  const lastContent = messages.at(-1)?.content;

  // Track scroll position to show/hide button
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;
      setShowScrollButton(!isNearBottom);
    };

    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
    });
    return () => cancelAnimationFrame(raf);
  }, [lastId, lastContent, loading]);

  const handleRetry = (messageId: string) => {
    // Find this message and the one before it
    const index = messages.findIndex(m => m.id === messageId);
    if (index === -1) return;

    // The message being retried is the assistant's message.
    // The previous message should be the user's message.
    const userMessage = messages[index - 1];
    if (userMessage && userMessage.role === 'user') {
      dispatch(retryMessageThunk({
        assistantId: messageId,
        content: userMessage.content,
        fileMetadata: userMessage.fileMetadata
      }));
    }
  };

  /* ── Non-conversation views ───────────────────── */
  if (activeView !== 'conversations') {
    const isArchived = activeView === 'archived';
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center max-w-xs w-full"
        >
          <div
            className="flex items-center justify-center mb-6"
            style={{
              width: 56,
              height: 56,
              border: '1px solid var(--border-hard)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-raised)',
            }}
          >
            {isArchived
              ? <Archive className="w-6 h-6" style={{ color: 'var(--text-muted)' }} />
              : <Book    className="w-6 h-6" style={{ color: 'var(--text-muted)' }} />}
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] mb-2" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
            {isArchived ? 'Archive' : 'Library'}
          </p>
          <h2 className="text-lg font-bold text-center mb-2" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {isArchived ? 'No archived chats' : 'Library is empty'}
          </h2>
          <p className="text-[13px] text-center leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {isArchived
              ? 'Your archived conversations will appear here.'
              : 'Save favourite prompts and documents to your library.'}
          </p>
        </motion.div>
      </div>
    );
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex-1 flex flex-col h-full w-full overflow-hidden relative">
      {/* ── Message list ──────────────────────────── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto flex flex-col"
        style={{ paddingTop: 24, paddingBottom: 8 }}
      >
        <div className="w-full max-w-3xl mx-auto px-4 md:px-6 flex-1 flex flex-col">
          {isEmpty ? (
            /* ── Empty state ── */
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-start justify-center min-h-full py-16"
            >
              {/* Status badge */}
              <div
                className="flex items-center gap-2 mb-8"
                style={{
                  padding: '5px 12px',
                  border: '1px solid var(--accent-border)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-muted)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full animate-amber-pulse" style={{ background: 'var(--accent)' }} />
                <span className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                  Model ready · GPT-4o
                </span>
              </div>

              {/* Main headline — typographic brutalism */}
              <h1
                className="font-black leading-[0.95] mb-5"
                style={{
                  fontSize: 'clamp(2.4rem, 6vw, 4.5rem)',
                  letterSpacing: '-0.04em',
                  color: 'var(--text-primary)',
                  maxWidth: 700,
                }}
              >
                What&rsquo;s on
                <br />
                <span style={{ color: 'var(--accent)' }}>your mind</span>
                ?
              </h1>

              <p
                className="text-[14px] leading-relaxed mb-12"
                style={{ color: 'var(--text-muted)', maxWidth: 460 }}
              >
                Advanced reasoning, code generation, and analysis — all in one terminal.
              </p>

              {/* Quick prompt chips */}
              <div className="flex flex-wrap gap-2">
                {[
                  '⚡ Debug my code',
                  '✦ Write an essay',
                  '⊞ Explain a concept',
                  '∅ Summarise a document',
                ].map((chip) => (
                  <span
                    key={chip}
                    className="text-[11px] font-medium cursor-default transition-all duration-150"
                    style={{
                      padding: '6px 12px',
                      border: '1px solid var(--border-hard)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-muted)',
                      background: 'var(--bg-raised)',
                      fontFamily: 'var(--font-mono)',
                      letterSpacing: '0.01em',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLSpanElement).style.borderColor = 'var(--accent-border)';
                      (e.currentTarget as HTMLSpanElement).style.color = 'var(--text-secondary)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLSpanElement).style.borderColor = 'var(--border-hard)';
                      (e.currentTarget as HTMLSpanElement).style.color = 'var(--text-muted)';
                    }}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            /* ── Messages ── */
            <div className="w-full flex flex-col gap-6 py-6">
              <AnimatePresence initial={false}>
                {messages.map((message) => (
                  <MessageBubble 
                    key={message.id} 
                    message={message} 
                    onRetry={handleRetry}
                  />
                ))}

                {loading && (
                  <motion.div
                    key="thinking"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-end"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center gap-1.5"
                        style={{
                          padding: '10px 16px',
                          border: '1px solid var(--border-soft)',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-surface)',
                        }}
                      >
                        <span
                          className="mr-3 text-[10px] font-bold uppercase tracking-[0.15em]"
                          style={{ color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}
                        >
                          Assistant is thinking…
                        </span>
                        <Loader2 className="w-3 h-3 animate-spin mr-1" style={{ color: 'var(--accent)' }} />
                        <span className="w-1.5 h-1.5 rounded-full thinking-dot-1" style={{ background: 'var(--accent)' }} />
                        <span className="w-1.5 h-1.5 rounded-full thinking-dot-2" style={{ background: 'var(--accent)' }} />
                        <span className="w-1.5 h-1.5 rounded-full thinking-dot-3" style={{ background: 'var(--accent)' }} />
                      </div>
                      <div
                        className="flex items-center justify-center flex-shrink-0"
                        style={{
                          width: 28,
                          height: 28,
                          background: 'var(--accent)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        <Zap className="w-3.5 h-3.5" style={{ color: '#080808' }} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* ── Scroll to bottom FAB ────────────────── */}
      <AnimatePresence>
        {showScrollButton && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute bottom-32 right-8 z-40"
          >
            <button
              onClick={scrollToBottom}
              className="flex items-center justify-center transition-all duration-200 active:scale-95 shadow-xl"
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'var(--bg-raised)',
                border: '1px solid var(--accent-border)',
                color: '#ffffff',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-surface)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-raised)'; }}
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ─────────────────────────────── */}
      <div
        className="flex-shrink-0 w-full px-4 md:px-6 pb-6 pt-3"
        style={{
          borderTop: '1px solid var(--border-ghost)',
          background: 'var(--bg-base)',
        }}
      >
        <div className="w-full max-w-3xl mx-auto">
          <ChatInput isFloating={false} />
        </div>
      </div>
    </div>
  );
}
