import React, { useMemo, useState } from 'react';
import { Position, PositionStatus, FilterPeriod } from '../types';
import { AlertCircle, CheckCircle, Pencil, Trash2, Download, Upload } from 'lucide-react';
import { formatDate } from '../services/dateUtils';

interface PositionsLogProps {
  positions: Position[];
  timeRange: FilterPeriod;
  onAddPosition: () => void;
  onEditPosition: (position: Position) => void;
  onDeletePosition: (id: string) => void | Promise<void>;
  onImportPositions: (positions: Position[]) => void;
}

const SLA_TARGET_DAYS = 45;

const PositionsLog: React.FC<PositionsLogProps> = ({ 
  positions, 
  onAddPosition, 
  onEditPosition, 
  onDeletePosition,
  onImportPositions
}) => {
  const [filterText, setFilterText] = useState('');

  const tableData = useMemo(() => {
    return positions.map(pos => {
      let timeToFill = '-';
      let filledWithinSLA = false;
      let fulfillmentPct = 0;

      if (pos.Filled && pos.dateAnnounced) {
        const start = new Date(pos.dateAnnounced).getTime();
        const end = new Date(pos.Filled).getTime();
        const days = Math.floor((end - start) / (1000 * 60 * 60 * 24));
        timeToFill = `${days} days`;
        filledWithinSLA = days <= SLA_TARGET_DAYS;
      }

      if (pos.requestedHeadcount > 0) {
        fulfillmentPct = Math.round((pos.headsFilled / pos.requestedHeadcount) * 100);
      }

      return {
        ...pos,
        calculatedTimeToFill: timeToFill,
        filledWithinSLA,
        fulfillmentPct
      };
    }).filter(p => 
      p.title.toLowerCase().includes(filterText.toLowerCase()) || 
      p.department.toLowerCase().includes(filterText.toLowerCase())
    );
  }, [positions, filterText]);

  const handleExportCSV = () => {
    const headers = ["Position Title", "Department", "HC", "Req Date", "Announced", "Shortlisted", "Filled", "Status", "Time to Fill", "Fulfillment"];
    const rows = tableData.map(p => [
      p.title,
      p.department,
      p.requestedHeadcount,
      p.dateRequested,
      p.dateAnnounced,
      p.Shortlisteddate,
      p.Filled,
      p.status,
      p.calculatedTimeToFill,
      `${p.fulfillmentPct}% (${p.headsFilled}/${p.requestedHeadcount})`
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(","));

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `RecruitFlow_Positions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status: PositionStatus) => {
    switch (status) {
      case PositionStatus.CANCELLED: return 'text-red-600 bg-red-50 border-red-200';
      case PositionStatus.FILLED: return 'text-green-700 bg-green-50 border-green-200';
      case PositionStatus.OPEN_ANNOUNCED: return 'text-orange-700 bg-orange-50 border-orange-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white shadow-sm rounded-lg border border-slate-200 overflow-hidden">
      <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-20">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Positions Log</h2>
          <p className="text-xs text-slate-500 italic">Global Demand & Outcome Tracker</p>
        </div>
        <div className="flex gap-2">
            <input 
                type="text" 
                placeholder="Search positions..." 
                className="px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
            />
            <button 
              onClick={handleExportCSV} 
              className="flex items-center gap-2 px-3 py-2 text-slate-600 border border-slate-300 rounded text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <Download size={16} /> Export
            </button>
            <button 
              className="flex items-center gap-2 px-3 py-2 text-slate-600 border border-slate-300 rounded text-sm font-medium hover:bg-slate-50 transition-colors"
              onClick={() => alert("Bulk Import feature is currently being validated for schema compatibility.")}
            >
              <Upload size={16} /> Import
            </button>
            <button 
              onClick={onAddPosition}
              className="bg-orange-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-orange-700 transition-colors shadow-sm"
            >
            + New Position
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-4 py-3 border-b">Position Title</th>
              <th className="px-4 py-3 border-b">Department</th>
              <th className="px-4 py-3 border-b text-center">HC</th>
              <th className="px-4 py-3 border-b">Req. Date</th>
              <th className="px-4 py-3 border-b">Announced</th>
              <th className="px-4 py-3 border-b">Shortlisted</th>
              <th className="px-4 py-3 border-b">Filled</th>
              <th className="px-4 py-3 border-b">Status</th>
              <th className="px-4 py-3 border-b text-center bg-slate-100">Time to Fill</th>
              <th className="px-4 py-3 border-b text-center bg-slate-100">Fulfillment</th>
              <th className="px-4 py-3 border-b text-center bg-slate-100">SLA</th>
              <th className="px-4 py-3 border-b text-right w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tableData.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-4 py-3 font-medium text-slate-900">{row.title}</td>
                <td className="px-4 py-3 text-slate-600">{row.department}</td>
                <td className="px-4 py-3 text-center">{row.requestedHeadcount}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.dateRequested)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.dateAnnounced)}</td>
                <td className="px-4 py-3 text-sky-700 font-medium">{formatDate(row.Shortlisteddate)}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(row.Filled)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${getStatusColor(row.status)}`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center bg-slate-50 font-mono text-slate-700">
                    {row.calculatedTimeToFill}
                </td>
                <td className="px-4 py-3 text-center bg-slate-50">
                    <span className="font-bold text-slate-900">
                      {row.fulfillmentPct}% ({row.headsFilled}/{row.requestedHeadcount})
                    </span>
                </td>
                <td className="px-4 py-3 text-center bg-slate-50">
                   {row.status === PositionStatus.FILLED ? (
                     row.filledWithinSLA ? 
                     <span className="text-green-600 flex justify-center"><CheckCircle size={16} /></span> : 
                     <span className="text-red-500 flex justify-center"><AlertCircle size={16} /></span>
                   ) : (
                    <span className="text-slate-300">-</span>
                   )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onEditPosition(row)} className="text-slate-400 hover:text-orange-600 p-1 rounded hover:bg-orange-50"><Pencil size={15} /></button>
                    <button onClick={() => {if (window.confirm("Confirm deletion?")) onDeletePosition(row.id);}} className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-red-50"><Trash2 size={15} /></button>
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

export default PositionsLog;