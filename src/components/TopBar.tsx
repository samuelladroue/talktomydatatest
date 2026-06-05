import { Bell, Sparkles } from 'lucide-react';
import type { PageId } from '../types';

const PAGE_TITLES: Record<PageId, string> = {
  'overview': 'Overview',
  'ask-netter': 'Ask Netter',
  'data-sources': 'Data sources',
  'signal-extraction': 'Signal extraction',
  'segments': 'Segments',
  'trends': 'Trends',
  'region-detail': 'Region detail',
  'audit-trail': 'Sources & audit',
};

interface TopBarProps {
  currentPage: PageId;
  navigate: (page: PageId) => void;
}

export default function TopBar({ currentPage, navigate }: TopBarProps) {
  return (
    <header
      className="h-14 flex items-center px-6 gap-4 flex-shrink-0 z-10"
      style={{ backgroundColor: 'var(--panel)', borderBottom: '1px solid var(--border)' }}
    >
      <span className="text-[13.5px] font-medium" style={{ color: 'var(--text)' }}>
        {PAGE_TITLES[currentPage]}
      </span>
      <span className="text-[11px] hidden md:inline" style={{ color: 'var(--quaternary)' }}>· Q3 FY26 · Jul – Sep 2026</span>

      <div className="flex-1" />

      {/* Ask Netter quick action */}
      <button
        onClick={() => navigate('ask-netter')}
        className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-[9px] transition-colors group"
        style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-med)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
      >
        <Sparkles size={12} strokeWidth={1.75} style={{ color: 'var(--accent)' }} />
        <span className="text-[11.5px]" style={{ color: 'var(--secondary)' }}>Ask anything</span>
        <span className="text-[10px] font-medium px-1 rounded font-mono" style={{ color: 'var(--tertiary)', backgroundColor: 'var(--panel)', border: '1px solid var(--border)' }}>⌘K</span>
      </button>

      <button className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200" style={{ color: 'var(--tertiary)' }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--surface)'; e.currentTarget.style.color = 'var(--secondary)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--tertiary)'; }}>
        <Bell size={14.5} strokeWidth={1.75} />
      </button>

      {/* Retail Director avatar */}
      <div className="flex items-center gap-2 ml-1">
        <div className="text-right hidden lg:block">
          <div className="text-[11.5px] font-medium leading-tight" style={{ color: 'var(--text)' }}>Retail Director</div>
          <div className="text-[9.5px] leading-tight" style={{ color: 'var(--tertiary)' }}>Meridian</div>
        </div>
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(160deg, #2A2833 0%, #17151F 100%)' }}>
          <span className="text-white text-[10.5px] font-semibold">RD</span>
        </div>
      </div>
    </header>
  );
}
