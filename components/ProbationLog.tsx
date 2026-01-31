import React, { useMemo, useState } from 'react';
import { ProbationRecord, EvalStatus, FinalStatus } from '../types';
import { ShieldCheck, Pencil, Trash2, Search, CalendarClock } from 'lucide-react';
import { formatDate } from '../services/dateUtils';

interface ProbationLogProps {
  probationRecords: ProbationRecord[];
  onEditRecord: (record: ProbationRecord) => void;
  onDeleteRecord: (id: string) => void;
  onStatusChange: (id: string, field: 'evalStatus' | 'finalStatus', value: string) => void;
}

const ProbationLog: React.FC<ProbationLogProps> = ({ probationRecords, onEditRecord, onDeleteRecord, onStatusChange }) => {
  const [filterText, setFilterText] = useState('');

  const tableData = useMemo(() => {
    return probationRecords.filter(r => 
        r.staffName.toLowerCase().includes(filterText.toLowerCase()) ||
        r.positionTitle.toLowerCase().includes(filterText.toLowerCase()) ||
        r.department.toLowerCase().includes(filterText.toLowerCase())
    );
  }, [probationRecords, filterText]);

  const getCountdown = (confirmationDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const confDate = new Date(confirmationDate);
    confDate.setHours(0, 0, 0, 0);
    
    const diffTime = confDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let badgeColor = 'bg-green-100 text-green-800 border-green-200';
    if (diffDays < 15) badgeColor = 'bg-red-100 text-red-800 border-red-200';
    else if (diffDays <= 30) badgeColor = 'bg-amber-100 text-amber-800 border-amber-200';
    
    return {
        days: diffDays,
        badge: badgeColor,
        label: diffDays < 0 ? 'Overdue' : `${diffDays} Days`
    };
  };

  return (
    <div className="flex flex-col h-full bg-white shadow-sm rounded-lg border border-slate-200 overflow-hidden">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-20">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Probation Log</h2>
          <p className="text-xs text-slate-500 italic">Efficiency & Confirmation Management</p>
        </div>
        <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input type="text" placeholder="Filter staff..." className="pl-9 pr-3 py-2 border border-slate-300 rounded text-sm w-64 focus:ring-2 focus:ring-orange-500 outline-none" value={filterText} onChange={e => setFilterText(e.target.value)} />
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-4 py-3 border-b">Staff Name</th>
              <th className="px-4 py-3 border-b">Position</th>
              <th className="px-4 py-3 border-b">Department</th>
              <th className="px-4 py-3 border-b">Start Date</th>
              <th className="px-4 py-3 border-b text-center">Duration</th>
              <th className="px-4 py-3 border-b">Confirmation</th>
              <th className="px-4 py-3 border-b text-center">Countdown</th>
              <th className="px-4 py-3 border-b">Eval Status</th>
              <th className="px-4 py-3 border-b">Final Status</th>
              <th className="px-4 py-3 border-b text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tableData.map((row) => {
              const countdown = getCountdown(row.confirmationDate);
              return (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-4 py-3 font-medium text-slate-900 flex items-center gap-2">
                    <ShieldCheck size={14} className="text-orange-500" />
                    {row.staffName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{row.positionTitle}</td>
                  <td className="px-4 py-3 text-slate-500">{row.department}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(row.startDate)}</td>
                  <td className="px-4 py-3 text-center text-slate-400">{row.probationDuration}d</td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{formatDate(row.confirmationDate)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold border ${countdown.badge}`}>
                        {countdown.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select 
                        value={row.evalStatus} 
                        onChange={(e) => onStatusChange(row.id, 'evalStatus', e.target.value)}
                        className="text-xs border-none bg-transparent focus:ring-0 cursor-pointer font-medium text-slate-600"
                    >
                        {Object.values(EvalStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select 
                        value={row.finalStatus} 
                        onChange={(e) => onStatusChange(row.id, 'finalStatus', e.target.value)}
                        className={`text-xs border-none bg-transparent focus:ring-0 cursor-pointer font-bold ${row.finalStatus === FinalStatus.CONFIRMED ? 'text-green-600' : 'text-slate-600'}`}
                    >
                        {Object.values(FinalStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* FIX: Render both Edit (Pencil) and Delete (Trash) buttons */}
                      <button 
                        onClick={() => onEditRecord(row)} 
                        className="text-slate-400 hover:text-orange-600 p-1 rounded hover:bg-orange-50"
                        title="Edit Record"
                      >
                        <Pencil size={15} />
                      </button>
                      <button 
                        onClick={() => {if (window.confirm("Confirm deletion of probation record?")) onDeleteRecord(row.id);}} 
                        className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-red-50"
                        title="Delete Record"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {tableData.length === 0 && (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                <CalendarClock size={48} className="mb-4 opacity-20" />
                <p>No probation records found matching your filters.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default ProbationLog;