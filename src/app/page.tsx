'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import Sidebar from '@/components/ui/Sidebar';
import dynamic from 'next/dynamic';

const DashboardPage = dynamic(() => import('@/components/pages/DashboardPage'), { ssr: false });
const EnginePage = dynamic(() => import('@/components/pages/EnginePage'), { ssr: false });
const ModelBuilderPage = dynamic(() => import('@/components/pages/ModelBuilderPage'), { ssr: false });
const PredictionsPage = dynamic(() => import('@/components/pages/PredictionsPage'), { ssr: false });
const PhysicsPage = dynamic(() => import('@/components/pages/PhysicsPage'), { ssr: false });

const pages: Record<string, React.ComponentType> = {
  dashboard: DashboardPage,
  engine: EnginePage,
  'model-builder': ModelBuilderPage,
  predictions: PredictionsPage,
  physics: PhysicsPage,
};

export default function Home() {
  const { currentPage, sidebarOpen } = useStore();
  const PageComponent = pages[currentPage] || DashboardPage;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#06060a]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <main
        className="flex-1 overflow-y-auto overflow-x-hidden transition-all duration-300"
        style={{ marginLeft: sidebarOpen ? 260 : 72 }}
      >
        <div className="p-6 min-h-screen">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <PageComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
