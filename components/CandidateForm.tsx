import React, { useState, useEffect } from 'react';
import { Candidate, Position, CandidateStatus, Recommendation } from '../types';

interface CandidateFormProps {
  initialData?: Candidate | null;
  positions: Position[];
  onSubmit: (data: Omit<Candidate, 'id'> & { probationDuration?: number }) => void;
  onCancel: () => void;
}

const CandidateForm: React.FC<CandidateFormProps> = ({ initialData, positions, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    linkedPositionId: '',
    dateApplied: new Date().toISOString().split('T')[0],
    dateShortlisted: '', 
    dateInterview1: '',
    dateInterview2: '',
    dateOfferSent: '',
    dateResponseReceived: '',
    dateOnboarded: '',
    status: CandidateStatus.APPLIED,
    recommendation: Recommendation.PENDING,
    remarks: ''
  });

  const [probationDuration, setProbationDuration] = useState<number>(60);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        linkedPositionId: initialData.linkedPositionId,
        dateApplied: initialData.dateApplied,
        dateShortlisted: initialData.dateShortlisted || '',
        dateInterview1: initialData.dateInterview1 || '',
        dateInterview2: initialData.dateInterview2 || '',
        dateOfferSent: initialData.dateOfferSent || '',
        dateResponseReceived: initialData.dateResponseReceived || '',
        dateOnboarded: initialData.dateOnboarded || '',
        status: initialData.status,
        recommendation: initialData.recommendation,
        remarks: initialData.remarks
      });
    } else if (positions.length > 0) {
        setFormData(prev => ({...prev, linkedPositionId: positions[0].id}));
    }
  }, [initialData, positions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.status === CandidateStatus.ONBOARDED && !formData.dateOnboarded) {
      alert("Please provide the 'Date Onboarded' for this staff member.");
      return;
    }

    // Fix: Added missing 'Shortlisted' property required by Candidate interface
    onSubmit({
      ...formData,
      Shortlisted: 'YES',
      dateShortlisted: formData.dateShortlisted || null,
      dateInterview1: formData.dateInterview1 || null,
      dateInterview2: formData.dateInterview2 || null,
      dateOfferSent: formData.dateOfferSent || null,
      dateResponseReceived: formData.dateResponseReceived || null,
      dateOnboarded: formData.dateOnboarded || null,
      probationDuration: formData.status === CandidateStatus.ONBOARDED ? probationDuration : undefined
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Candidate Name</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Linked Position</label>
          <select
            name="linkedPositionId"
            required
            value={formData.linkedPositionId}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow"
          >
             <option value="" disabled>Select Position</option>
            {positions.map(pos => (
              <option key={pos.id} value={pos.id}>{pos.title} ({pos.id})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Date Applied</label>
          <input
            type="date"
            name="dateApplied"
            required
            value={formData.dateApplied}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow"
          />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Date Interview 1</label>
           <input type="date" name="dateInterview1" value={formData.dateInterview1} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Date Interview 2</label>
           <input type="date" name="dateInterview2" value={formData.dateInterview2} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow" />
        </div>
      </div>
       
       <div className="grid grid-cols-3 gap-4">
         <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Date Offer Sent</label>
           <input type="date" name="dateOfferSent" value={formData.dateOfferSent} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Date Onboarded</label>
           <input type="date" name="dateOnboarded" value={formData.dateOnboarded} onChange={handleChange} className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow" />
        </div>
        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1 font-bold text-sky-700">Date Short.</label>
           <input type="date" name="dateShortlisted" value={formData.dateShortlisted} onChange={handleChange} className="w-full px-3 py-2 border border-sky-200 bg-sky-50 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none transition-shadow" />
        </div>
       </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow"
          >
            {Object.values(CandidateStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Recommendation</label>
          <select
            name="recommendation"
            value={formData.recommendation}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow"
          >
            {Object.values(Recommendation).map(rec => (
              <option key={rec} value={rec}>{rec}</option>
            ))}
          </select>
        </div>
      </div>

      {formData.status === CandidateStatus.ONBOARDED && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg animate-in slide-in-from-top-2 duration-300">
          <label className="block text-xs font-extrabold text-orange-700 uppercase mb-2">Automation: Set Probation Duration</label>
          <select
            value={probationDuration}
            onChange={(e) => setProbationDuration(Number(e.target.value))}
            className="w-full px-3 py-2 border border-orange-300 rounded bg-white text-sm font-medium focus:ring-2 focus:ring-orange-500 outline-none"
          >
            <option value={60}>60 Days</option>
            <option value={120}>120 Days</option>
            <option value={183}>183 Days</option>
          </select>
          <p className="mt-2 text-[10px] text-orange-600 italic leading-snug">
            Setting status to <b>Onboarded</b> will automatically generate a staff entry in the <b>Probation Log</b> if it doesn't already exist.
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
        <textarea
          name="remarks"
          value={formData.remarks}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none transition-shadow"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded hover:bg-orange-700 transition-colors shadow-sm"
        >
          {initialData ? 'Save Changes' : 'Add Candidate'}
        </button>
      </div>
    </form>
  );
};

export default CandidateForm;