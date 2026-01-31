import React, { useState, useMemo, useEffect } from 'react';
import { Position, Candidate, Activity, CandidateStatus, Recommendation, PositionStatus, FilterPeriod, ProbationRecord, EvalStatus, FinalStatus } from './types';
import { fetchAllData, saveToSheet } from './services/api'; 
import PositionsLog from './components/PositionsLog';
import CandidateLog from './components/CandidateLog';
import ProbationLog from './components/ProbationLog';
import ProbationEditForm from './components/ProbationEditForm';
import Dashboard from './components/Dashboard';
import ActivityLog from './components/ActivityLog';
import Modal from './components/Modal';
import PositionForm from './components/PositionForm';
import CandidateForm from './components/CandidateForm';
import LandingPage from './components/LandingPage';
import { LayoutDashboard, Users, Briefcase, Calendar, History, Loader2, Home, UserCheck } from 'lucide-react';
import { cleanDateForStorage } from './services/dateUtils';

type View = 'DASHBOARD' | 'POSITIONS' | 'CANDIDATES' | 'PROBATION' | 'ACTIVITY';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  const [showLanding, setShowLanding] = useState(true);
  
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  const [positions, setPositions] = useState<Position[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [probationRecords, setProbationRecords] = useState<ProbationRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const data = await fetchAllData();
      setPositions(data.positions || []);
      setCandidates(data.candidates || []);
      setProbationRecords(data.probation || []);
      setActivities(data.activities || []);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'POSITION' | 'CANDIDATE' | 'PROBATION_EDIT' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);

  const logActivity = async (type: string) => {
    const now = new Date();
    const newActivity: Activity = {
      id: `ACT-${Date.now()}`,
      type,
      timestamp: now.toISOString()
    };
    setActivities(prev => [newActivity, ...prev]);
    await saveToSheet('activity', 'create', newActivity);
  };

  const handleEnterApp = (targetTab?: string) => {
    setShowLanding(false);
    if (targetTab === 'positions') setCurrentView('POSITIONS');
    else if (targetTab === 'candidates') setCurrentView('CANDIDATES');
    else if (targetTab === 'activities') setCurrentView('ACTIVITY');
    else if (targetTab === 'probation') setCurrentView('PROBATION');
    else setCurrentView('DASHBOARD');
  };

  const handleBackToLanding = () => {
    setShowLanding(true);
  };

  const effectiveRange = useMemo(() => {
    const now = new Date();
    let start = '';
    let end = '';
    if (filterPeriod === 'CUSTOM') return { start: startDate, end: endDate };
    else if (filterPeriod === 'LAST_YEAR') {
      const d = new Date(); d.setFullYear(now.getFullYear() - 1);
      start = d.toISOString().split('T')[0];
    } else if (filterPeriod === 'LAST_QUARTER') {
      const d = new Date(); d.setMonth(now.getMonth() - 3);
      start = d.toISOString().split('T')[0];
    } else if (filterPeriod === 'LAST_MONTH') {
      const d = new Date(); d.setMonth(now.getMonth() - 1);
      start = d.toISOString().split('T')[0];
    }
    return { start, end };
  }, [filterPeriod, startDate, endDate]);

  const filteredPositions = useMemo(() => {
    const { start, end } = effectiveRange;
    if (!start && !end) return positions;
    return positions.filter(p => {
      const d = p.dateRequested;
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  }, [positions, effectiveRange]);

  const filteredCandidates = useMemo(() => {
    const { start, end } = effectiveRange;
    if (!start && !end) return candidates;
    return candidates.filter(c => {
      const d = c.dateApplied;
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  }, [candidates, effectiveRange]);

  const handleGenerateCandidates = async (pos: Position, manualShortlistedDate: string | null, names: string[]) => {
    if (!pos.shortlistedCount || pos.shortlistedCount <= 0) return alert("Please specify a Shortlisted Count.");
    const existing = candidates.some(c => c.linkedPositionId === pos.id);
    if (existing) return alert("Candidate pipeline already initialized.");
    setIsSyncing(true);
    try {
      const newBatch: Candidate[] = [];
      const bridgeDate = manualShortlistedDate || pos.Shortlisteddate; 
      for (let i = 0; i < pos.shortlistedCount; i++) {
        const candidateName = names[i]?.trim() || `New Candidate ${i + 1}`;
        const newCand: Candidate = {
          id: `C-${Date.now()}-${i}`,
          name: candidateName,
          linkedPositionId: pos.id,
          dateApplied: pos.dateAnnounced || pos.dateRequested,
          Shortlisted: 'YES',
          dateShortlisted: bridgeDate,
          dateInterview1: null, dateInterview2: null, dateOfferSent: null, dateResponseReceived: null, dateOnboarded: null,
          status: CandidateStatus.SHORTLISTED, recommendation: Recommendation.PENDING, remarks: 'Auto-generated'
        };
        newBatch.push(newCand);
        await saveToSheet('candidate', 'create', newCand);
      }
      setCandidates(prev => [...prev, ...newBatch]);
      logActivity(`Generated ${newBatch.length} candidates for ${pos.title}`);
      setIsModalOpen(false);
    } finally { setIsSyncing(false); }
  };

  const handleProbationStatusChange = async (id: string, field: 'evalStatus' | 'finalStatus', value: string) => {
    const record = probationRecords.find(r => r.id === id);
    if (!record) return;
    const updated = { ...record, [field]: value };
    setProbationRecords(prev => prev.map(r => r.id === id ? updated : r));
    await saveToSheet('probation', 'update', updated);
  };

  const savePosition = async (data: Omit<Position, 'id'>) => {
    setIsSyncing(true);
    try {
      const cleanData = { ...data, dateRequested: cleanDateForStorage(data.dateRequested)!, dateAnnounced: cleanDateForStorage(data.dateAnnounced), Shortlisteddate: cleanDateForStorage(data.Shortlisteddate), Filled: cleanDateForStorage(data.Filled) };
      if (editingItem) {
        const item = { ...cleanData, id: editingItem.id } as Position;
        setPositions(prev => prev.map(p => p.id === item.id ? item : p));
        await saveToSheet('position', 'update', item);
      } else {
        const item = { ...cleanData, id: `P-${Date.now()}` } as Position;
        setPositions(prev => [...prev, item]);
        await saveToSheet('position', 'create', item);
      }
      setIsModalOpen(false);
    } finally { setIsSyncing(false); }
  };

  const saveCandidate = async (data: Omit<Candidate, 'id'> & { probationDuration?: number }) => {
    setIsSyncing(true);
    try {
      const { probationDuration, ...candidateData } = data;
      const cleanData = { ...candidateData, dateApplied: cleanDateForStorage(candidateData.dateApplied)!, dateShortlisted: cleanDateForStorage(candidateData.dateShortlisted), dateInterview1: cleanDateForStorage(candidateData.dateInterview1), dateInterview2: cleanDateForStorage(candidateData.dateInterview2), dateOfferSent: cleanDateForStorage(candidateData.dateOfferSent), dateOnboarded: cleanDateForStorage(candidateData.dateOnboarded) };
      
      let finalCandidate: Candidate;
      if (editingItem) {
        finalCandidate = { ...cleanData, id: editingItem.id } as Candidate;
        setCandidates(prev => prev.map(c => c.id === finalCandidate.id ? finalCandidate : c));
        await saveToSheet('candidate', 'update', finalCandidate);
      } else {
        finalCandidate = { ...cleanData, id: `C-${Date.now()}` } as Candidate;
        setCandidates(prev => [...prev, finalCandidate]);
        await saveToSheet('candidate', 'create', finalCandidate);
      }

      // AUTOMATION TRIGGER: IF Status Onboarded
      if (finalCandidate.status === CandidateStatus.ONBOARDED && probationDuration) {
        // 1. Duplicate Check - FIX: Implement Check-Before-Write mechanism
        const linkedPos = positions.find(p => p.id === finalCandidate.linkedPositionId);
        const isDuplicate = probationRecords.some(r => 
          r.staffName === finalCandidate.name && 
          linkedPos?.title === r.positionTitle
        );

        if (isDuplicate) {
          alert("Staff already exists in Probation Log.");
        } else {
          if (linkedPos && finalCandidate.dateOnboarded) {
            // 2. Execute Creation
            const start = new Date(finalCandidate.dateOnboarded);
            const confDate = new Date(start);
            confDate.setDate(start.getDate() + probationDuration);

            const newProbation: ProbationRecord = {
              id: `PR-${Date.now()}`,
              staffName: finalCandidate.name,
              positionTitle: linkedPos.title,
              department: linkedPos.department,
              startDate: finalCandidate.dateOnboarded,
              probationDuration: probationDuration,
              confirmationDate: confDate.toISOString().split('T')[0],
              evalStatus: EvalStatus.PENDING,
              finalStatus: FinalStatus.PROBATIONARY
            };
            
            setProbationRecords(prev => [...prev, newProbation]);
            await saveToSheet('probation', 'create', newProbation);
            logActivity(`Auto-generated probation for ${newProbation.staffName}`);
          }
        }
      }

      setIsModalOpen(false);
    } finally { setIsSyncing(false); }
  };

  const saveProbation = async (data: ProbationRecord) => {
    setIsSyncing(true);
    try {
      const cleanData = {
        ...data,
        confirmationDate: cleanDateForStorage(data.confirmationDate)!
      };
      setProbationRecords(prev => prev.map(r => r.id === data.id ? cleanData : r));
      await saveToSheet('probation', 'update', cleanData);
      setIsModalOpen(false);
      logActivity(`Updated probation record for ${data.staffName}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const NavItem = ({ view, label, icon: Icon }: { view: View; label: string; icon: any }) => (
    <button onClick={() => setCurrentView(view)} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${currentView === view ? 'bg-orange-50 text-orange-700 border-r-4 border-orange-500' : 'text-slate-600 hover:bg-orange-50'}`}>
      <Icon size={18} /> {label}
    </button>
  );

  if (showLanding) return <LandingPage onEnter={handleEnterApp} />;
  if (isLoading) return <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-orange-500 mb-4" size={48} /><p>RecruitFlow Syncing...</p></div>;

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden relative">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-full z-30">
        <div className="p-6 border-b flex items-center justify-between">
          <span className="font-extrabold text-xl text-orange-700 tracking-tight">AFT-RecruitFlow</span>
        </div>
        <nav className="flex-1 py-6">
          <NavItem view="DASHBOARD" label="Dashboard" icon={LayoutDashboard} />
          <NavItem view="POSITIONS" label="Positions Log" icon={Briefcase} />
          <NavItem view="CANDIDATES" label="Candidate Log" icon={Users} />
          <NavItem view="PROBATION" label="Probation Log" icon={UserCheck} />
          <NavItem view="ACTIVITY" label="Activity Log" icon={History} />
        </nav>
        <div className="p-4 border-t space-y-3 bg-slate-50">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider"><Calendar size={12} /> Global Time Filter</div>
          <div className="space-y-2">
            <select value={filterPeriod} onChange={e => setFilterPeriod(e.target.value as FilterPeriod)} className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded focus:ring-1 focus:ring-orange-500 outline-none bg-white font-medium text-slate-700">
              <option value="ALL">All Time</option><option value="LAST_YEAR">Last Year</option><option value="LAST_QUARTER">Last Quarter</option><option value="LAST_MONTH">Last Month</option><option value="CUSTOM">Custom Range</option>
            </select>
            {filterPeriod === 'CUSTOM' && (
              <div className="space-y-2 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
                <div><label className="text-[10px] text-slate-500 block mb-0.5">Start Date</label><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded focus:ring-1 focus:ring-orange-500 outline-none" /></div>
                <div><label className="text-[10px] text-slate-500 block mb-0.5">End Date</label><input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded focus:ring-1 focus:ring-orange-500 outline-none" /></div>
              </div>
            )}
            <button onClick={handleBackToLanding} className="w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-50 transition-colors"><Home size={14} /> Back to Portal</button>
          </div>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-hidden">
        {currentView === 'DASHBOARD' && <Dashboard positions={filteredPositions} candidates={filteredCandidates} />}
        {currentView === 'POSITIONS' && <PositionsLog positions={filteredPositions} timeRange={filterPeriod} onAddPosition={() => {setEditingItem(null); setModalType('POSITION'); setIsModalOpen(true);}} onEditPosition={pos => {setEditingItem(pos); setModalType('POSITION'); setIsModalOpen(true);}} onDeletePosition={async id => {setPositions(p => p.filter(x => x.id !== id)); await saveToSheet('position', 'delete', {id});}} onImportPositions={() => {}} />}
        {currentView === 'CANDIDATES' && (
            <div className="flex flex-col h-full gap-4">
                <CandidateLog candidates={filteredCandidates} positions={positions} onAddCandidate={() => {setEditingItem(null); setModalType('CANDIDATE'); setIsModalOpen(true);}} onEditCandidate={c => {setEditingItem(c); setModalType('CANDIDATE'); setIsModalOpen(true);}} onDeleteCandidate={async id => {setCandidates(c => c.filter(x => x.id !== id)); await saveToSheet('candidate', 'delete', {id});}} />
            </div>
        )}
        {currentView === 'PROBATION' && (
          <ProbationLog 
            probationRecords={probationRecords} 
            onDeleteRecord={async id => {
              setProbationRecords(p => p.filter(x => x.id !== id)); 
              await saveToSheet('probation', 'delete', {id});
            }} 
            onStatusChange={handleProbationStatusChange} 
            onEditRecord={record => {
              setEditingItem(record);
              setModalType('PROBATION_EDIT');
              setIsModalOpen(true);
            }} 
          />
        )}
        {currentView === 'ACTIVITY' && <ActivityLog activities={activities} />}
      </main>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={modalType === 'POSITION' ? 'Position Workspace' : modalType === 'PROBATION_EDIT' ? 'Edit Probation Record' : 'Candidate Workspace'}>
        {modalType === 'POSITION' ? (
          <PositionForm initialData={editingItem} onSubmit={savePosition} onCancel={() => setIsModalOpen(false)} onGenerate={handleGenerateCandidates} />
        ) : modalType === 'PROBATION_EDIT' ? (
          <ProbationEditForm initialData={editingItem} onSubmit={saveProbation} onCancel={() => setIsModalOpen(false)} />
        ) : (
          <CandidateForm initialData={editingItem} positions={positions} onSubmit={saveCandidate} onCancel={() => setIsModalOpen(false)} />
        )}
      </Modal>
      {isSyncing && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/60 backdrop-blur-sm"><Loader2 className="animate-spin text-orange-600 mr-2" /> Syncing Cloud Data...</div>}
    </div>
  );
};

export default App;