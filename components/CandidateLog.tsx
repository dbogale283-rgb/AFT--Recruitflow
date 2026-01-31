import React, { useMemo, useState } from 'react';
import { Candidate, Position, CandidateStatus } from '../types';
import { Pencil, Trash2, Download, Search } from 'lucide-react';
import { formatDate } from '../services/dateUtils';

interface CandidateLogProps {
  candidates: Candidate[];
  positions: Position[];
  onAddCandidate: () => void;
  onEditCandidate: (candidate: Candidate) => void;
  onDeleteCandidate: (id: string) => void;
}

const CandidateLog: React.FC<CandidateLogProps> = ({ candidates, positions, onAddCandidate, onEditCandidate, onDeleteCandidate }) => {
  const [filterText, setFilterText] = useState('');

  const getPositionTitle = (posId: string) => positions.find(p => p.id === posId)?.title || 'Unknown';

  const tableData = useMemo(() => {
    return candidates.filter(c => 
        c.name.toLowerCase().includes(filterText.toLowerCase()) ||
        getPositionTitle(c.linkedPositionId).toLowerCase().includes(filterText.toLowerCase())
    );
  }, [candidates, positions, filterText]);

  // EXPORT TO CSV (Strict Schema Alignment)
  const handleExportCSV = () => {
    const headers = [
      "Candidate Name", 
      "Position", 
      "Applied", 
      "Date Shortlisted", // Map internal key for user download
      "Intv 1", 
      "Intv 2", 
      "Offer Sent", 
      "Response", 
      "Onboarded", 
      "Status", 
      "Recommendation", 
      "Remarks"
    ];

    const rows = tableData.map(c => [
      c.name,
      getPositionTitle(c.linkedPositionId),
      c.dateApplied,
      c.dateShortlisted,
      c.dateInterview1,
      c.dateInterview2,
      c.dateOfferSent,
      c.dateResponseReceived,
      c.dateOnboarded,
      c.status,
      c.recommendation,
      c.remarks
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(","));

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `RecruitFlow_Candidates_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-white shadow-sm rounded-lg border border-slate-200 overflow-hidden">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-20">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Candidate Log</h2>
          <p className="text-xs text-slate-500 italic">Volume, Pipeline & Outcome Management</p>
        </div>
        <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input type="text" placeholder="Filter candidates..." className="pl-9 pr-3 py-2 border border-slate-300 rounded text-sm w-64 focus:ring-2 focus:ring-orange-500 outline-none" value={filterText} onChange={e => setFilterText(e.target.value)} />
            </div>
            <button onClick={handleExportCSV} className="flex items-center gap-2 px-3 py-2 text-slate-600 border border-slate-300 rounded text-sm font-medium hover:bg-slate-50"><Download size={16} /> Export</button>
            <button onClick={onAddCandidate} className="bg-orange-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-orange-700 shadow-sm">+ Add Candidate</button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-4 py-3 border-b">Candidate Name</th>
              <th className="px-4 py-3 border-b">Linked Position</th>
              <th className="px-4 py-3 border-b">Applied</th>
              <th className="px-4 py-3 border-b text-sky-800 font-bold">Date Short.</th>
              <th className="px-4 py-3 border-b">Intv 1</th>
              <th className="px-4 py-3 border-b">Intv 2</th>
              <th className="px-4 py-3 border-b">Offer Sent</th>
              <th className="px-4 py-3 border-b text-green-700 font-bold">Onboarded</th>
              <th className="px-4 py-3 border-b">Status</th>
              <th className="px-4 py-3 border-b">Recommendation</th>
              <th className="px-4 py-3 border-b text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tableData.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
                <td className="px-4 py-3 text-orange-600 font-medium">{getPositionTitle(row.linkedPositionId)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.dateApplied)}</td>
                {/* SOURCE: dateShortlisted */}
                <td className="px-4 py-3 text-sky-800 font-bold">{formatDate(row.dateShortlisted)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.dateInterview1)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.dateInterview2)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.dateOfferSent)}</td>
                <td className="px-4 py-3 text-green-700 font-bold">{formatDate(row.dateOnboarded)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${row.status === CandidateStatus.ONBOARDED ? 'bg-green-100 text-green-800 border-green-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{row.status}</span>
                </td>
                <td className="px-4 py-3 text-slate-500">{row.recommendation}</td>
                <td className="px-4 py-3 text-right">
                   <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onEditCandidate(row)} className="text-slate-400 hover:text-orange-600 p-1 rounded"><Pencil size={15} /></button>
                    <button onClick={() => onDeleteCandidate(row.id)} className="text-slate-400 hover:text-red-600 p-1 rounded"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidateLog;