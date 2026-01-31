import React from 'react';
import { Activity } from '../types';
import { History } from 'lucide-react';

interface ActivityLogProps {
  activities: Activity[];
}

const ActivityLog: React.FC<ActivityLogProps> = ({ activities }) => {
  // Sort activities by newest first
  const sortedActivities = [...activities].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
        <History size={16} className="text-slate-500" />
        <h3 className="text-sm font-bold text-slate-700">Recent Activity Log</h3>
        <span className="text-xs text-slate-400 ml-auto">Retained for 74h</span>
      </div>
      <div className="flex-1 overflow-y-auto p-0">
        {sortedActivities.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-400 italic">
            No activity recorded yet.
          </div>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 sticky top-0">
              <tr>
                <th className="px-4 py-2 font-medium w-40">Timestamp</th>
                <th className="px-4 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedActivities.map((activity) => (
                <tr key={activity.id} className="hover:bg-orange-50 transition-colors">
                  <td className="px-4 py-2 text-slate-400 font-mono whitespace-nowrap">
                    {new Date(activity.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-slate-700">
                    {activity.type}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;