import { useState, useEffect, useRef } from 'react';
import type { PageId } from './types';
import Layout from './components/Layout';
import Overview from './pages/Overview';
import AskNetter from './pages/AskNetter';
import DataSources from './pages/DataSources';
import SignalExtraction from './pages/SignalExtraction';
import Segments from './pages/Segments';
import Trends from './pages/Trends';
import RegionDetail from './pages/RegionDetail';
import AuditTrail from './pages/AuditTrail';

function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('overview');
  const [selectedRegionId, setSelectedRegionId] = useState<string>('amer');
  // Ref instead of state — survives StrictMode's synthetic remount and acts as a one-shot.
  const pendingQueryRef = useRef<string>('');

  const navigate = (page: PageId, regionId?: string) => {
    if (regionId) setSelectedRegionId(regionId);
    setCurrentPage(page);
  };

  const askNetter = (query: string) => {
    pendingQueryRef.current = query;
    setCurrentPage('ask-netter');
  };

  const consumePendingQuery = (): string => {
    const q = pendingQueryRef.current;
    pendingQueryRef.current = '';
    return q;
  };

  // Global ⌘K / Ctrl+K → jump to Ask Netter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCurrentPage('ask-netter');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':
        return <Overview navigate={navigate} askNetter={askNetter} />;
      case 'ask-netter':
        return <AskNetter navigate={navigate} consumePendingQuery={consumePendingQuery} />;
      case 'data-sources':
        return <DataSources navigate={navigate} />;
      case 'signal-extraction':
        return <SignalExtraction navigate={navigate} />;
      case 'segments':
        return <Segments navigate={navigate} />;
      case 'trends':
        return <Trends />;
      case 'region-detail':
        return <RegionDetail regionId={selectedRegionId} navigate={navigate} />;
      case 'audit-trail':
        return <AuditTrail />;
      default:
        return <Overview navigate={navigate} askNetter={askNetter} />;
    }
  };

  return (
    <Layout currentPage={currentPage} navigate={navigate}>
      {renderPage()}
    </Layout>
  );
}

export default App;
