import React, { useState, useMemo } from 'react';
import { Candidate, Position, ProbationRecord, EvalStatus, FinalStatus, CandidateStatus } from '../types';
import { UserPlus, Calendar, ArrowRightCircle } from 'lucide-react';

interface ProbationWorkspaceProps {
  candidates: Candidate[];
  positions: Position[];
  existingProbation: ProbationRecord[];
  onGenerate: (data: Omit<ProbationRecord, 'id'>) => void;
  onCancel: () => void;
}

const ProbationWorkspace: React.FC<ProbationWorkspaceProps> = ({ candidates, positions, existingProbation, onGenerate, onCancel }) => {
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(60);

  // Show only onboarded candidates NOT already in probation
  const eligibleCandidates = useMemo(() => {
    return candidates.filter(c => 
        c.status === CandidateStatus.ONBOARDED && 
        !existingProbation.some(p => p.staffName === c.name)
    );
  }, [candidates, existingProbation]);

  const handleGenerate = () => {
    const candidate = candidates.find(c => c.id === selectedCandidateId);
    if (!candidate) return alert("Please select a candidate.");

    const position = positions.find(p => p.id === candidate.linkedPositionId);
    if (!position) return alert("Position details not found.");

    // Calculation: Confirmation = Start Date + Duration
    const start = new Date(startDate);
    const confirmation = new Date(start);
    confirmation.setDate(start.getDate() + duration);

    onGenerate({
        staffName: candidate.name,
        positionTitle: position.title,
        department: position.department,
        startDate,
        probationDuration: duration,
        confirmationDate: confirmation.toISOString().split('T')[0],
        evalStatus: EvalStatus.PENDING,
        finalStatus: FinalStatus.PROBATIONARY
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-5">
        <div className="flex items-center gap-2 text-orange-800 font-bold text-sm mb-4">
          <UserPlus size={18} /> Staff Onboarding Engine
        </div>
        
        <div className="grid grid-cols-1 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Onboarded Candidate</label>
            <select 
              value={selectedCandidateId} 
              onChange={e => setSelectedCandidateId(e.target.value)}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none bg-white"
            >
              <option value="">-- Choose Candidate --</option>
              {eligibleCandidates.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)} 
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Probation Duration</label>
              <select 
                value={duration} 
                onChange={e => setDuration(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none bg-white"
              >
                <option value={60}>60 Days</option>
                <option value={120}>120 Days</option>
                <option value={183}>183 Days</option>
              </select>
            </div>
          </div>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={!selectedCandidateId}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded text-sm font-bold transition-all shadow-md ${
            !selectedCandidateId 
            ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
            : 'bg-orange-600 text-white hover:bg-orange-700 active:scale-[0.98]'
          }`}
        >
          <ArrowRightCircle size={18} /> Generate Staff Record
        </button>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ProbationWorkspace;