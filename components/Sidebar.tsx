'use client';

import {
  PlusCircle,
  MessageSquare,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveView, resetChat, loadConversation, deleteConversation } from '@/features/chat/chatSlice';
import { selectActiveView, selectConversations, selectConversationId } from '@/features/chat/chatSelectors';
import { ActiveView } from '@/types/chat';
import { AppDispatch } from '@/lib/store';
import { setConversationHistory, resetConversation } from '@/lib/openaiService';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const dispatch = useDispatch<AppDispatch>();
  const activeView = useSelector(selectActiveView);
  const conversations = useSelector(selectConversations);
  const activeConversationId = useSelector(selectConversationId);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    return conversations.filter((conv) =>
      conv.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [conversations, searchQuery]);

  const handleNavClick = (view: ActiveView) => dispatch(setActiveView(view));

  const handleChatClick = (id: string) => {
    const conv = conversations.find((c) => c.id === id);
    if (conv) {
      setConversationHistory(
        conv.messages.map((m) => ({
          role: m.role as 'user' | 'assistant' | 'system',
          content: m.content,
        }))
      );
    }
    dispatch(loadConversation(id));
  };

  const handleNewChat = () => {
    resetConversation();
    dispatch(resetChat());
    dispatch(setActiveView('conversations'));
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    dispatch(deleteConversation(id));
  };

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}
    >
      {/* ── Header with Close Button ───────────────── */}
      <div className="flex items-center justify-end px-4 pt-3 lg:hidden">
        <button
          onClick={onClose}
          className="p-1.5 rounded-full transition-all duration-150 hover:bg-white/5 group"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5 text-gray-500 group-hover:text-white" />
        </button>
      </div>
      {/* ── Search ─────────────────────────────────── */}
      <div className="px-4 pt-5 pb-3">
        <div className="relative group">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors duration-150"
            style={{ color: 'var(--text-ghost)' }}
          />
          <input
            type="text"
            placeholder="Search chats…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2.5 pl-9 pr-3 text-[12px] transition-all outline-none"
            style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-soft)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-mono)',
            }}
            onFocus={(e) => {
              (e.target as HTMLInputElement).style.border = '1px solid var(--accent-border)';
            }}
            onBlur={(e) => {
              (e.target as HTMLInputElement).style.border = '1px solid var(--border-soft)';
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:text-white transition-colors"
              title="Clear search"
            >
              <X className="w-3 h-3 text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* ── New Chat button ─────────────────────────── */}
      <div className="px-4 pb-4">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-between transition-all duration-150 active:scale-[0.98] group"
          style={{
            padding: '9px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-hard)',
            background: 'var(--bg-raised)',
            color: 'var(--text-secondary)',
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget as HTMLButtonElement;
            btn.style.border = '1px solid var(--accent-border)';
            btn.style.color = 'var(--accent)';
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget as HTMLButtonElement;
            btn.style.border = '1px solid var(--border-hard)';
            btn.style.color = 'var(--text-secondary)';
          }}
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="w-3.5 h-3.5 transition-transform duration-150 group-hover:rotate-90" />
            <span className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ fontFamily: 'var(--font-mono)' }}>
              New Chat
            </span>
          </div>
          <kbd
            className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[9px] font-bold"
            style={{
              border: '1px solid var(--border-hard)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-ghost)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            ⌘K
          </kbd>
        </button>
      </div>

      {/* ── Divider ─────────────────────────────────── */}
      <div style={{ height: 1, background: 'var(--border-ghost)', margin: '0 16px' }} />

      {/* ── Nav + History ───────────────────────────── */}
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-5 px-4">

        <div className="flex flex-col gap-0.5">
          <SectionLabel>Navigation</SectionLabel>
          <NavItem
            icon={<MessageSquare className="w-4 h-4" />}
            label="Conversations"
            active={activeView === 'conversations'}
            onClick={() => handleNavClick('conversations')}
          />
        </div>

        {/* History section */}
        {activeView === 'conversations' && (conversations.length > 0 || searchQuery) && (
          <div className="flex flex-col gap-0.5">
            <SectionLabel>{searchQuery ? 'Search Results' : 'Recent'}</SectionLabel>
            <div className="flex flex-col gap-0.5">
              <AnimatePresence mode="popLayout">
                {filteredConversations.length > 0 ? (
                  filteredConversations.map((conv, i) => {
                    const isActive = activeConversationId === conv.id;
                    return (
                      <motion.div
                        key={conv.id}
                        layout
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.2, delay: i * 0.04 }}
                        className="group"
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => handleChatClick(conv.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleChatClick(conv.id);
                            }
                          }}
                          className="w-full flex items-center justify-between text-left relative transition-all duration-150 active:scale-[0.99] cursor-pointer"
                          style={{
                            padding: '8px 10px 8px 14px',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${isActive ? 'var(--accent-border)' : 'transparent'}`,
                            background: isActive ? 'var(--accent-muted)' : 'transparent',
                            outline: 'none',
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) (e.currentTarget as HTMLDivElement).style.background = 'var(--bg-raised)';
                          }}
                          onMouseLeave={(e) => {
                            if (!isActive) (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                          }}
                        >
                          <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                            <span
                              className="text-[12px] font-medium truncate pr-6"
                              style={{
                                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                                fontWeight: isActive ? 600 : 400,
                              }}
                            >
                              {conv.title}
                            </span>
                            <span
                              className="text-[9px] font-bold uppercase tracking-[0.12em]"
                              style={{ color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}
                            >
                              {new Date(conv.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          {/* Trash Icon — Visible on hover */}
                          <button
                            onClick={(e) => handleDelete(e, conv.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 rounded transition-all duration-150"
                            title="Delete conversation"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-400 hover:text-red-500" />
                          </button>

                          {/* Amber indicator */}
                          {isActive && (
                            <span
                              className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-full"
                              style={{ background: 'var(--accent)' }}
                            />
                          )}
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-4 px-2 text-center"
                  >
                    <p className="text-[11px] text-gray-500 italic" style={{ fontFamily: 'var(--font-mono)' }}>
                      No matches found
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* ── Footer status indicator ──────────────────── */}
      <div
        className="flex items-center gap-2 px-5 py-4"
        style={{ borderTop: '1px solid var(--border-ghost)' }}
      >
        <span className="w-1.5 h-1.5 rounded-full animate-amber-pulse" style={{ background: 'var(--accent)' }} />
        <span className="text-[9px] font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}>
          System Online
        </span>
      </div>
    </div>
  );
}

/* ─── helpers ─────────────────────────────────────────── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-[9px] font-bold uppercase tracking-[0.18em] mb-2 px-2"
      style={{ color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}
    >
      {children}
    </p>
  );
}

function NavItem({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 transition-all duration-150 relative text-left active:scale-[0.98]"
      style={{
        padding: '8px 10px',
        borderRadius: 'var(--radius-sm)',
        border: `1px solid ${active ? 'var(--accent-border)' : 'transparent'}`,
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
      {active && (
        <span
          className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full"
          style={{ background: 'var(--accent)' }}
        />
      )}
      <span style={{ color: 'inherit' }}>{icon}</span>
      <span className="text-[12px] font-medium tracking-tight">{label}</span>
    </button>
  );
}
