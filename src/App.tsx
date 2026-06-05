import { useState, useEffect, useRef } from 'react';
import type { PageId } from './types';
import Layout from './components/Layout';
import Overview from './pages/Overview';
import AskMyData from './pages/AskMyData';
import ClinicalNotes from './pages/ClinicalNotes';
import StructuredExtraction from './pages/StructuredExtraction';
import Cohorts from './pages/Cohorts';
import Trends from './pages/Trends';
import PatientDetail from './pages/PatientDetail';
import AuditTrail from './pages/AuditTrail';

function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('overview');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('PT-1021');
  // Ref instead of state — survives StrictMode's synthetic remount and acts as a one-shot.
  const pendingQueryRef = useRef<string>('');

  const navigate = (page: PageId, patientId?: string) => {
    if (patientId) setSelectedPatientId(patientId);
    setCurrentPage(page);
  };

  const askMyData = (query: string) => {
    pendingQueryRef.current = query;
    setCurrentPage('ask-mydata');
  };

  const consumePendingQuery = (): string => {
    const q = pendingQueryRef.current;
    pendingQueryRef.current = '';
    return q;
  };

  // Global ⌘K / Ctrl+K shortcut → jump to Ask MyData
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCurrentPage('ask-mydata');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':
        return <Overview navigate={navigate} askMyData={askMyData} />;
      case 'ask-mydata':
        return <AskMyData navigate={navigate} consumePendingQuery={consumePendingQuery} />;
      case 'clinical-notes':
        return <ClinicalNotes navigate={navigate} />;
      case 'structured-extraction':
        return <StructuredExtraction />;
      case 'cohorts':
        return <Cohorts navigate={navigate} />;
      case 'trends':
        return <Trends />;
      case 'patient-detail':
        return <PatientDetail patientId={selectedPatientId} navigate={navigate} />;
      case 'audit-trail':
        return <AuditTrail />;
      default:
        return <Overview navigate={navigate} askMyData={askMyData} />;
    }
  };

  return (
    <Layout currentPage={currentPage} navigate={navigate}>
      {renderPage()}
    </Layout>
  );
}

export default App;
