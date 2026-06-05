import { Bell, Settings, Search } from 'lucide-react';
import type { PageId } from '../types';

const PAGE_TITLES: Record<PageId, string> = {
  'overview': 'Overview',
  'ask-mydata': 'Ask MyData',
  'clinical-notes': 'Clinical Notes',
  'structured-extraction': 'Structured Extraction',
  'cohorts': 'Cohorts',
  'trends': 'Trends',
  'patient-detail': 'Patient Detail',
  'audit-trail': 'Sources & Audit Trail',
};

interface TopBarProps {
  currentPage: PageId;
  navigate: (page: PageId) => void;
}

export default function TopBar({ currentPage, navigate }: TopBarProps) {
  return (
    <header
      className="h-14 flex items-center px-6 gap-4 flex-shrink-0 z-10"
      style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid rgba(15, 23, 42, 0.06)',
      }}
    >
      <span className="text-[13.5px] font-medium tracking-tight" style={{ color: '#0F172A' }}>
        {PAGE_TITLES[currentPage]}
      </span>

      <div className="flex-1" />

      {/* Quick-search shortcut hint */}
      <button
        onClick={() => navigate('ask-mydata')}
        className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] transition-colors group"
        style={{
          backgroundColor: '#FAFAFB',
          border: '1px solid rgba(15,23,42,0.06)',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.12)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.06)'; }}
      >
        <Search size={11.5} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
        <span className="text-[11.5px]" style={{ color: '#94A3B8' }}>Ask MyData</span>
        <span
          className="text-[10px] font-medium px-1 py-0 rounded"
          style={{
            color: '#94A3B8',
            backgroundColor: '#FFFFFF',
            border: '1px solid rgba(15,23,42,0.08)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          ⌘K
        </span>
      </button>

      <div className="flex items-center gap-0.5 ml-1">
        <button className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200" style={{ color: '#94A3B8' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(15,23,42,0.04)'; e.currentTarget.style.color = '#475569'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
        >
          <Bell size={14.5} strokeWidth={1.75} />
        </button>
        <button className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200" style={{ color: '#94A3B8' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(15,23,42,0.04)'; e.currentTarget.style.color = '#475569'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#94A3B8'; }}
        >
          <Settings size={14.5} strokeWidth={1.75} />
        </button>
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center ml-2 ring-2 ring-white"
          style={{ background: 'linear-gradient(135deg, #6366F1 0%, #14B8A6 100%)' }}
        >
          <span className="text-white text-[10.5px] font-semibold">MH</span>
        </div>
      </div>
    </header>
  );
}
