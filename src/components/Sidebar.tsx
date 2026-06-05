import {
  LayoutDashboard, MessageSquareText, FileText, Layers,
  Users, TrendingUp, User, Shield, type LucideIcon
} from 'lucide-react';
import type { PageId } from '../types';
import LunaJoyLogo from './LunaJoyLogo';

interface SidebarProps {
  currentPage: PageId;
  navigate: (page: PageId) => void;
}

const NAV_ITEMS: { id: PageId; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'ask-mydata', label: 'Ask MyData', icon: MessageSquareText },
  { id: 'clinical-notes', label: 'Clinical Notes', icon: FileText },
  { id: 'structured-extraction', label: 'Structured Extraction', icon: Layers },
  { id: 'cohorts', label: 'Cohorts', icon: Users },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'patient-detail', label: 'Patient Detail', icon: User },
  { id: 'audit-trail', label: 'Sources & Audit Trail', icon: Shield },
];

export default function Sidebar({ currentPage, navigate }: SidebarProps) {
  return (
    <aside className="w-60 flex-shrink-0 flex flex-col h-full" style={{ backgroundColor: '#0F1320' }}>
      {/* Brand — Luna Joy workspace */}
      <div className="px-5 pt-5 pb-5">
        <button
          onClick={() => navigate('overview')}
          className="flex items-center transition-opacity duration-200"
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.8'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
          aria-label="Luna Joy — home"
        >
          <LunaJoyLogo height={24} variant="light" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto scrollbar-thin">
        <div className="space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] font-medium transition-all duration-200 group relative ${
                  active ? 'sidebar-active text-white' : 'hover:bg-white/[0.04]'
                }`}
                style={!active ? { color: '#94A3B8' } : undefined}
              >
                <Icon size={15} strokeWidth={active ? 2 : 1.75} className={active ? 'text-sky-300' : 'transition-colors group-hover:text-slate-200'} style={!active ? { color: '#64748B' } : undefined} />
                <span className="flex-1 text-left tracking-[-0.005em]">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer — single quiet line */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 text-[10.5px]" style={{ color: '#475569' }}>
          <span className="w-1 h-1 rounded-full" style={{ backgroundColor: '#475569' }} />
          Synthetic data
        </div>
      </div>
    </aside>
  );
}
