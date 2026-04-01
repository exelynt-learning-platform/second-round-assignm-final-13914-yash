'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { ChatWindow } from '@/components/ChatWindow';
import { ChatHeader } from '@/components/ChatHeader';
import { RightSidebar } from '@/components/RightSidebar';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setIsSidebarOpen(true);
    }
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((v) => !v);

  return (
    <div className="flex h-screen overflow-hidden font-sans antialiased terminal-grid" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* ── Left sidebar ────────────────────────────── */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Mobile backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 z-[60] lg:hidden"
              style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}
            />

            <motion.aside
              key="sidebar"
              initial={{ x: -280, opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0.5 }}
              transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }} // Smooth "Out-Quart" curve
              className="fixed lg:relative inset-y-0 left-0 w-[280px] h-full flex-shrink-0 z-[70] lg:z-auto overflow-hidden bg-base border-r border-soft"
              style={{
                boxShadow: '4px 0 32px rgba(0,0,0,0.6)',
              }}
            >
              <Sidebar onClose={() => setIsSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main area ───────────────────────────────── */}
      <main className="flex-1 flex flex-col relative overflow-hidden min-w-0" style={{ background: 'var(--bg-base)' }}>
        <ChatHeader toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />

        <div className="flex-1 relative overflow-hidden flex flex-col" style={{ zIndex: 10 }}>
          <ChatWindow />
        </div>
      </main>
    </div>
  );
}
