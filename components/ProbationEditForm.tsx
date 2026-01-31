import React, { useState, useEffect } from 'react';
import { ProbationRecord, EvalStatus, FinalStatus } from '../types';
import { formatDate } from '../services/dateUtils';

interface ProbationEditFormProps {
  initialData: ProbationRecord;
  onSubmit: (data: ProbationRecord) => void;
  onCancel: () => void;
}

const ProbationEditForm: React.FC<ProbationEditFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<ProbationRecord>({ ...initialData });

  useEffect(() => {
    setFormData({ ...initialData });
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded border border-slate-200">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Staff Name</label>
          <p className="text-sm font-semibold text-slate-700">{formData.staffName}</p>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Position</label>
          <p className="text-sm font-semibold text-slate-700">{formData.positionTitle}</p>
        </div>
        <div className="mt-2">
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Department</label>
          <p className="text-xs text-slate-600">{formData.department}</p>
        </div>
        <div className="mt-2">
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Start Date</label>
          <p className="text-xs text-slate-600">{formatDate(formData.startDate)}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Confirmation Date</label>
          <input
            type="date"
            name="confirmationDate"
            required
            value={formData.confirmationDate}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Eval Status</label>
            <select
              name="evalStatus"
              value={formData.evalStatus}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none"
            >
              {Object.values(EvalStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Final Status</label>
            <select
              name="finalStatus"
              value={formData.finalStatus}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-orange-500 focus:outline-none"
            >
              {Object.values(FinalStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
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
          Update Record
        </button>
      </div>
    </form>
  );
};

export default ProbationEditForm;