import {
  LayoutDashboard, Sparkles, Database, ScanLine,
  Layers, TrendingUp, Globe, ShieldCheck, type LucideIcon,
} from 'lucide-react';
import type { PageId } from '../types';
import NetterLogo from './NetterLogo';

interface SidebarProps {
  currentPage: PageId;
  navigate: (page: PageId) => void;
}

const NAV_SECTIONS: { heading: string; items: { id: PageId; label: string; icon: LucideIcon }[] }[] = [
  {
    heading: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'ask-netter', label: 'Ask Netter', icon: Sparkles },
    ],
  },
  {
    heading: 'Explore',
    items: [
      { id: 'data-sources', label: 'Data sources', icon: Database },
      { id: 'signal-extraction', label: 'Signal extraction', icon: ScanLine },
      { id: 'segments', label: 'Segments', icon: Layers },
      { id: 'trends', label: 'Trends', icon: TrendingUp },
      { id: 'region-detail', label: 'Region detail', icon: Globe },
    ],
  },
  {
    heading: 'Governance',
    items: [
      { id: 'audit-trail', label: 'Sources & audit', icon: ShieldCheck },
    ],
  },
];

export default function Sidebar({ currentPage, navigate }: SidebarProps) {
  return (
    <aside className="w-60 flex-shrink-0 flex flex-col h-full" style={{ backgroundColor: 'var(--panel)', borderRight: '1px solid var(--border)' }}>
      {/* Brand */}
      <div className="px-5 pt-5 pb-4">
        <button onClick={() => navigate('overview')} className="flex items-center" aria-label="Netter — home">
          <NetterLogo size={24} />
        </button>
        {/* Workspace switcher */}
        <div className="mt-4 flex items-center gap-2 px-2 py-1.5 rounded-[9px]" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
          <span className="w-5 h-5 rounded-[6px] flex items-center justify-center text-[10px] font-bold flex-shrink-0" style={{ backgroundColor: 'var(--text)', color: '#fff' }}>M</span>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-medium leading-tight truncate" style={{ color: 'var(--text)' }}>Meridian</div>
            <div className="text-[9.5px] leading-tight truncate" style={{ color: 'var(--tertiary)' }}>Global consumer brand</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto scrollbar-thin">
        {NAV_SECTIONS.map(section => (
          <div key={section.heading} className="mb-4">
            <div className="px-2.5 mb-1.5 mono-label">{section.heading}</div>
            <div className="space-y-0.5">
              {section.items.map(({ id, label, icon: Icon }) => {
                const active = currentPage === id;
                return (
                  <button
                    key={id}
                    onClick={() => navigate(id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-[7px] rounded-[8px] text-[13px] font-medium transition-all duration-200 group relative ${active ? 'sidebar-active' : ''}`}
                    style={{ color: active ? 'var(--accent-strong)' : 'var(--secondary)' }}
                    onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = 'var(--surface)'; }}
                    onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <Icon size={15} strokeWidth={active ? 2.1 : 1.75} style={{ color: active ? 'var(--accent)' : 'var(--tertiary)' }} />
                    <span className="flex-1 text-left">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-2 text-[10.5px]" style={{ color: 'var(--tertiary)' }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--up)' }} />
          3 systems connected
        </div>
        <div className="text-[9.5px] mt-1" style={{ color: 'var(--quaternary)' }}>Synthetic demo data</div>
      </div>
    </aside>
  );
}
