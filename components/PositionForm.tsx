import React, { useState, useEffect, useRef } from 'react';
import { Position, PositionStatus } from '../types';
import { DEPARTMENTS } from '../services/mockData';
import { Zap, AlertTriangle } from 'lucide-react';

interface PositionFormProps {
  initialData?: Position | null;
  onSubmit: (data: Omit<Position, 'id'>) => void;
  onCancel: () => void;
  onGenerate: (pos: Position, manualShortlistedDate: string | null, names: string[]) => void;
}

const PositionForm: React.FC<PositionFormProps> = ({ initialData, onSubmit, onCancel, onGenerate }) => {
  const [formData, setFormData] = useState({
    title: '',
    department: DEPARTMENTS[0],
    requestedHeadcount: 1,
    dateRequested: new Date().toISOString().split('T')[0],
    dateAnnounced: '',
    Shortlisteddate: '',
    Filled: '',
    status: PositionStatus.REQUESTED,
    headsFilled: 0,
    shortlistedCount: 0
  });

  const [candidateNames, setCandidateNames] = useState<string[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        department: initialData.department,
        requestedHeadcount: initialData.requestedHeadcount,
        dateRequested: initialData.dateRequested,
        dateAnnounced: initialData.dateAnnounced || '',
        Shortlisteddate: initialData.Shortlisteddate || '',
        Filled: initialData.Filled || '',
        status: initialData.status,
        headsFilled: initialData.headsFilled,
        shortlistedCount: initialData.shortlistedCount || 0
      });
    }
  }, [initialData]);

  // Sync candidateNames array with shortlistedCount
  useEffect(() => {
    setCandidateNames(prev => {
      const count = formData.shortlistedCount;
      if (count === prev.length) return prev;
      if (count > prev.length) {
        return [...prev, ...Array(count - prev.length).fill('')];
      }
      return prev.slice(0, count);
    });
  }, [formData.shortlistedCount]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['requestedHeadcount', 'headsFilled', 'shortlistedCount'].includes(name) ? parseInt(value) || 0 : value
    }));
  };

  const handleNameChange = (index: number, value: string) => {
    const newNames = [...candidateNames];
    newNames[index] = value;
    setCandidateNames(newNames);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (index < candidateNames.length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handlePasteNames = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    // Split by new line or comma
    const names = pastedText
      .split(/[\n,]+/)
      .map(n => n.trim())
      .filter(n => n.length > 0);

    if (names.length > formData.shortlistedCount) {
      alert(`Error: Number of pasted names (${names.length}) exceeds the Shortlisted Count (${formData.shortlistedCount}).`);
      return;
    }

    const newNames = [...candidateNames];
    names.forEach((name, i) => {
      if (i < newNames.length) {
        newNames[i] = name;
      }
    });
    setCandidateNames(newNames);
  };

  const handleGenerateRequest = () => {
    if (!initialData) return alert("Please save the position first before generating candidates.");
    if (!formData.Shortlisteddate) return alert("Please select a Shortlisted Date.");
    if (formData.shortlistedCount <= 0) return alert("Shortlisted Count must be greater than 0.");
    
    onGenerate({ ...initialData, ...formData }, formData.Shortlisteddate, candidateNames);
  };

  const isGenerateDisabled = !formData.Shortlisteddate || formData.shortlistedCount <= 0;

  return (
    <div className="space-y-6">
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Position Title</label>
            <input type="text" name="title" required value={formData.title} onChange={handleChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Department</label>
            <select name="department" value={formData.department} onChange={handleChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none">
              {DEPARTMENTS.map(dept => <option key={dept} value={dept}>{dept}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Headcount</label>
            <input type="number" name="requestedHeadcount" value={formData.requestedHeadcount} onChange={handleChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Heads Filled</label>
            <input type="number" name="headsFilled" value={formData.headsFilled} onChange={handleChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
            <select name="status" value={formData.status} onChange={handleChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-orange-500 outline-none">
              {Object.values(PositionStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date Requested</label>
            <input type="date" name="dateRequested" value={formData.dateRequested} onChange={handleChange} className="w-full px-3 py-2 border rounded text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Announced</label>
            <input type="date" name="dateAnnounced" value={formData.dateAnnounced} onChange={handleChange} className="w-full px-3 py-2 border rounded text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold text-sky-600 uppercase mb-1">Shortlisted Date</label>
            <input type="date" name="Shortlisteddate" value={formData.Shortlisteddate} onChange={handleChange} className="w-full px-3 py-2 border border-sky-200 rounded text-xs bg-sky-50" />
          </div>
          <div>
            <label className="block text-xs font-bold text-green-600 uppercase mb-1">Date Filled</label>
            <input type="date" name="Filled" value={formData.Filled} onChange={handleChange} className="w-full px-3 py-2 border border-green-200 rounded text-xs bg-green-50" />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
          <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded hover:bg-slate-800 shadow-sm">{initialData ? 'Update Position' : 'Create Position'}</button>
        </div>
      </form>

      {initialData && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-orange-800 font-bold text-sm">
              <Zap size={16} fill="currentColor" /> Pipeline Engine
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-bold text-orange-600 uppercase">Shortlisted Count</label>
              <input 
                type="number" 
                name="shortlistedCount" 
                min="0"
                value={formData.shortlistedCount} 
                onChange={handleChange} 
                className="w-16 px-2 py-1 border border-orange-200 rounded text-xs outline-none focus:ring-1 focus:ring-orange-500" 
                placeholder="0" 
              />
            </div>
          </div>
          
          {formData.shortlistedCount > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                 <label className="text-[10px] font-bold text-orange-600 uppercase">Candidate Names (Matrix)</label>
                 <span className="text-[9px] text-orange-400 italic">Hint: Paste from Excel/Sheets</span>
              </div>
              <div 
                className="max-h-[200px] overflow-y-auto border border-orange-100 bg-white rounded p-2 space-y-2 shadow-inner"
                onPaste={handlePasteNames}
              >
                {candidateNames.map((name, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-300 w-4 font-mono">{index + 1}.</span>
                    <input 
                      type="text"
                      // Fix: ref callback must return void or a cleanup function.
                      ref={el => { inputRefs.current[index] = el; }}
                      value={name}
                      onChange={(e) => handleNameChange(index, e.target.value)}
                      onKeyDown={(e) => handleNameKeyDown(e, index)}
                      placeholder={`Candidate Name ${index + 1}`}
                      className="flex-1 text-xs px-2 py-1.5 border border-slate-100 rounded focus:border-orange-300 focus:outline-none bg-slate-50/50"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] text-orange-700 italic leading-tight flex items-start gap-1.5 mt-1">
            <AlertTriangle size={12} className="shrink-0 mt-0.5" />
            Generating will inject the <b>Shortlisted Date</b> and <b>Names</b> selected above into the log.
          </p>
          
          <button 
            onClick={handleGenerateRequest} 
            disabled={isGenerateDisabled}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded text-sm font-bold transition-all shadow-md ${
              isGenerateDisabled 
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed grayscale' 
              : 'bg-orange-600 text-white hover:bg-orange-700 active:scale-[0.98]'
            }`}
          >
            ⚡ Generate Candidates
          </button>
        </div>
      )}
    </div>
  );
};

export default PositionForm;