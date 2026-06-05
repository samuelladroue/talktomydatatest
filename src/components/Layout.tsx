import type { ReactNode } from 'react';
import type { PageId } from '../types';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface LayoutProps {
  children: ReactNode;
  currentPage: PageId;
  navigate: (page: PageId) => void;
}

export default function Layout({ children, currentPage, navigate }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg)' }}>
      <Sidebar currentPage={currentPage} navigate={navigate} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar currentPage={currentPage} navigate={navigate} />
        <main className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto scrollbar-thin animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
