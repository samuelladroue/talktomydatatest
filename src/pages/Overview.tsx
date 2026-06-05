import { useState } from 'react';
import { Sparkles, ArrowRight, Bot } from 'lucide-react';
import type { PageId } from '../types';

interface OverviewProps {
  navigate: (page: PageId) => void;
  askMyData: (query: string) => void;
}

const SUGGESTED_PROMPTS = [
  'Which patients show worsening anxiety over the last 60 days?',
  'Find patients with sleep deterioration and missed appointments.',
  'Compare postpartum vs anxiety therapy cohorts.',
];

export default function Overview({ navigate, askMyData }: OverviewProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = (text?: string) => {
    const q = (text ?? query).trim();
    if (q) {
      askMyData(q);
      setQuery('');
    } else {
      navigate('ask-mydata');
    }
  };

  return (
    <div className="px-8 pt-16 pb-10 max-w-4xl mx-auto">
      {/* HERO */}
      <section className="mb-16 text-center">
        <h1
          className="text-[32px] font-semibold leading-[1.1]"
          style={{ color: '#0F172A', letterSpacing: '-0.025em' }}
        >
          Clinical Notes <span className="gradient-text">Intelligence</span>
        </h1>

        {/* Simple subtitle with robot icon */}
        <div className="mt-3 mb-8 inline-flex items-center gap-1.5">
          <Bot size={13} strokeWidth={1.75} style={{ color: '#94A3B8' }} />
          <span className="text-[13px]" style={{ color: '#64748B' }}>Ask me anything</span>
        </div>

        {/* Input */}
        <div className="max-w-[640px] mx-auto">
          <form onSubmit={(e) => { e.preventDefault(); handleSearch(query); }}>
            <div
              className="relative rounded-[16px] transition-all duration-200"
              style={{
                backgroundColor: '#FFFFFF',
                border: `1px solid ${isFocused ? 'rgba(59,130,246,0.40)' : 'rgba(15,23,42,0.08)'}`,
                boxShadow: isFocused
                  ? '0 0 0 6px rgba(59,130,246,0.08), 0 16px 40px -16px rgba(15,23,42,0.12)'
                  : '0 8px 28px -12px rgba(15,23,42,0.10), 0 2px 4px rgba(15,23,42,0.04)',
              }}
            >
              <div className="flex items-center gap-3 pl-5 pr-2 py-2.5">
                <Sparkles
                  size={16}
                  strokeWidth={1.75}
                  style={{ color: isFocused ? '#3B82F6' : '#94A3B8' }}
                  className="flex-shrink-0 transition-colors"
                />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch(query)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  placeholder="Ask anything about your clinical notes…"
                  className="flex-1 bg-transparent text-[14.5px] py-2.5 focus:outline-none placeholder:text-slate-400 text-left"
                  style={{ color: '#0F172A' }}
                />
                <button
                  type="submit"
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center transition-all duration-200 flex-shrink-0"
                  style={{
                    backgroundColor: query.trim() ? '#0F172A' : 'rgba(15,23,42,0.06)',
                    color: query.trim() ? '#FFFFFF' : '#94A3B8',
                  }}
                  onMouseEnter={(e) => { if (query.trim()) e.currentTarget.style.backgroundColor = '#1E293B'; }}
                  onMouseLeave={(e) => { if (query.trim()) e.currentTarget.style.backgroundColor = '#0F172A'; }}
                >
                  <ArrowRight size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
          </form>

          {/* Example prompts behind the bar */}
          <div className="mt-5 flex flex-wrap gap-2 justify-center">
            {SUGGESTED_PROMPTS.map(prompt => (
              <button
                key={prompt}
                onClick={() => handleSearch(prompt)}
                className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] transition-all duration-200"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(15,23,42,0.08)',
                  color: '#475569',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(59,130,246,0.35)';
                  e.currentTarget.style.color = '#0F172A';
                  e.currentTarget.style.boxShadow = '0 2px 8px -2px rgba(15,23,42,0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(15,23,42,0.08)';
                  e.currentTarget.style.color = '#475569';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {prompt}
                <ArrowRight size={10} strokeWidth={1.75} className="opacity-0 group-hover:opacity-100 transition-opacity -mr-0.5" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Minimalist supporting section — 2 stats + 1 actionable insight */}
      <section className="space-y-6">
        {/* Two clean stats — symmetric grid */}
        <div className="grid grid-cols-2">
          <div className="text-center py-2">
            <div className="text-[30px] font-semibold leading-none tracking-tightest" style={{ color: '#D97706' }}>
              23
            </div>
            <div className="text-[12.5px] mt-2" style={{ color: '#64748B' }}>Patients with rising acuity</div>
          </div>
          <div className="text-center py-2" style={{ borderLeft: '1px solid rgba(15,23,42,0.06)' }}>
            <div className="text-[30px] font-semibold leading-none tracking-tightest" style={{ color: '#E11D48' }}>
              17
            </div>
            <div className="text-[12.5px] mt-2" style={{ color: '#64748B' }}>Need follow-up this week</div>
          </div>
        </div>

        {/* Operational insight */}
        <div
          className="rounded-[14px] p-6 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div
            className="absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #14B8A6 0%, transparent 70%)' }}
          />
          <div className="relative">
            <div className="text-[10px] font-medium uppercase tracking-[0.12em] mb-2.5" style={{ color: '#5EEAD4' }}>
              Operational insight
            </div>
            <div className="text-[14.5px] leading-relaxed mb-4 text-balance max-w-md" style={{ color: '#E2E8F0' }}>
              <span className="font-medium text-white">3 patients</span> need immediate care coordinator review based on anxiety escalation and appointment disengagement signals.
            </div>
            <button
              onClick={() => navigate('ask-mydata')}
              className="text-[12.5px] font-medium transition-colors flex items-center gap-1 group"
              style={{ color: '#5EEAD4' }}
            >
              View analysis
              <ArrowRight size={11} strokeWidth={2} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
