'use client';

import { useDispatch, useSelector } from 'react-redux';
import { resetChat } from '@/features/chat/chatSlice';
import { resetConversation } from '@/lib/openaiService';
import { selectMessages } from '@/features/chat/chatSelectors';
import { PlusCircle, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatHeaderProps {
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export function ChatHeader({ toggleSidebar, isSidebarOpen }: ChatHeaderProps) {
  const dispatch = useDispatch();
  const messages = useSelector(selectMessages);
  const isEmpty = messages.length === 0;

  const handleNewChat = () => {
    dispatch(resetChat());
    resetConversation();
  };

  return (
    <header
      className="amber-line-top flex-shrink-0 flex items-center justify-between px-5 h-[64px]"
      style={{
        background: 'var(--bg-base)',
        borderBottom: '1px solid var(--border-soft)',
        position: 'relative',
        zIndex: 50,
      }}
    >
      {/* Left: hamburger + wordmark */}
      <div className="flex items-center gap-4">
        {/* Hamburger — three bars with amber active state */}
        <button
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          className="flex flex-col justify-center gap-[5px] w-8 h-8 items-center rounded transition-colors duration-150"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
        >
          <span
            className="block h-[1.5px] rounded-full transition-all duration-300"
            style={{
              width: 18,
              background: 'currentColor',
              transform: isSidebarOpen ? 'translateY(6.5px) rotate(45deg)' : 'none',
            }}
          />
          <span
            className="block h-[1.5px] rounded-full transition-all duration-200"
            style={{
              width: 18,
              background: 'currentColor',
              opacity: isSidebarOpen ? 0 : 1,
            }}
          />
          <span
            className="block h-[1.5px] rounded-full transition-all duration-300"
            style={{
              width: 18,
              background: 'currentColor',
              transform: isSidebarOpen ? 'translateY(-6.5px) rotate(-45deg)' : 'none',
            }}
          />
        </button>

        {/* Brand mark — High Contrast B&W */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            style={{
              width: 28,
              height: 28,
              background: '#FFFFFF',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <Zap className="w-4 h-4" style={{ color: '#000000', strokeWidth: 3 }} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[13px] font-bold tracking-tight" style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              ChatBox
            </span>
            <span
              className="text-[9px] font-black uppercase tracking-[0.24em]"
              style={{ color: '#FFFFFF', marginTop: 1, fontFamily: 'var(--font-mono)', opacity: 0.9 }}
            >
              AI
            </span>
          </div>
        </div>
      </div>

      {/* Right: New Chat CTA */}
      <AnimatePresence>
        {!isEmpty && (
          <motion.button
            key="new-chat"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={handleNewChat}
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-150 active:scale-95"
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--accent-border)',
              color: 'var(--accent)',
              background: 'var(--accent-muted)',
              fontFamily: 'var(--font-mono)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-dim)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-muted)';
            }}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            New
          </motion.button>
        )}
      </AnimatePresence>
    </header>
  );
}
