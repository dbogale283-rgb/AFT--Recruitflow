import React, { useMemo } from 'react';
import { Position, Candidate, PositionStatus, CandidateStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Clock, Users, CheckCircle, TrendingUp, AlertTriangle, Briefcase, PieChart as PieChartIcon } from 'lucide-react';

interface DashboardProps {
  positions: Position[];
  candidates: Candidate[];
}

// Brand Palette: Orange Primary, Slate/Teal Complementary, Standard Success/Error
const COLORS = ['#f97316', '#475569', '#14b8a6', '#f59e0b', '#10b981', '#ef4444', '#6366f1', '#ec4899'];

const Dashboard: React.FC<DashboardProps> = ({ positions, candidates }) => {

  // Calculate High Level Metrics
  const metrics = useMemo(() => {
    // FIX: Using 'Filled' instead of 'dateFilled' to match type definition
    const filledPositions = positions.filter(p => p.status === PositionStatus.FILLED && p.Filled && p.dateAnnounced);
    
    // Avg Time to Fill
    let totalDays = 0;
    filledPositions.forEach(p => {
        const start = new Date(p.dateAnnounced!).getTime();
        // FIX: Using 'Filled' instead of 'dateFilled'
        const end = new Date(p.Filled!).getTime();
        totalDays += Math.floor((end - start) / (1000 * 60 * 60 * 24));
    });
    const avgTimeToFill = filledPositions.length ? Math.round(totalDays / filledPositions.length) : 0;

    // Fulfillment Rate (Total Heads Filled / Total Requested Heads)
    const totalRequested = positions.reduce((acc, curr) => acc + curr.requestedHeadcount, 0);
    const totalFilled = positions.reduce((acc, curr) => acc + curr.headsFilled, 0);
    const fulfillmentRate = totalRequested ? Math.round((totalFilled / totalRequested) * 100) : 0;

    // SLA Compliance (< 45 Days)
    const compliantCount = filledPositions.filter(p => {
        const start = new Date(p.dateAnnounced!).getTime();
        // FIX: Using 'Filled' instead of 'dateFilled'
        const end = new Date(p.Filled!).getTime();
        const days = Math.floor((end - start) / (1000 * 60 * 60 * 24));
        return days <= 45;
    }).length;
    const slaRate = filledPositions.length ? Math.round((compliantCount / filledPositions.length) * 100) : 0;

    return { avgTimeToFill, fulfillmentRate, slaRate, totalFilled, totalRequested };
  }, [positions]);

  // Volume Chart Data (Candidates by Stage)
  const volumeData = useMemo(() => {
    const stages = [
      { name: 'Applied', count: candidates.filter(c => c.status === CandidateStatus.APPLIED).length },
      { name: 'Interview', count: candidates.filter(c => c.status.includes('Interview')).length },
      { name: 'Offer Sent', count: candidates.filter(c => c.status === CandidateStatus.OFFER_SENT).length },
      { name: 'Onboarded', count: candidates.filter(c => c.status === CandidateStatus.ONBOARDED).length },
    ];
    return stages;
  }, [candidates]);

  // Demand Chart Data (Requested vs Announced)
  const demandData = useMemo(() => {
    // Simple mock grouping by month for demo purposes based on string dates
    // In real app, we'd do precise date manipulation
    const data: Record<string, { req: number, ann: number }> = {};
    
    positions.forEach(p => {
      const reqMonth = p.dateRequested.substring(0, 7); // YYYY-MM
      if (!data[reqMonth]) data[reqMonth] = { req: 0, ann: 0 };
      data[reqMonth].req += p.requestedHeadcount;

      if (p.dateAnnounced) {
        const annMonth = p.dateAnnounced.substring(0, 7);
        if (!data[annMonth]) data[annMonth] = { req: 0, ann: 0 };
        data[annMonth].ann += p.requestedHeadcount;
      }
    });

    return Object.keys(data).sort().map(k => ({
      name: k,
      Requested: data[k].req,
      Announced: data[k].ann
    }));
  }, [positions]);

  // 1. Open Positions by Department
  const openPositionsData = useMemo(() => {
    const data: Record<string, number> = {};
    positions.forEach(p => {
        if (p.status !== PositionStatus.FILLED && p.status !== PositionStatus.CANCELLED) {
            data[p.department] = (data[p.department] || 0) + 1;
        }
    });
    
    return Object.keys(data)
        .map(dept => ({ name: dept, count: data[dept] }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8); // Top 8 to avoid overcrowding
  }, [positions]);

  // 2. Candidate Status Distribution
  const statusDistData = useMemo(() => {
      const data: Record<string, number> = {};
      candidates.forEach(c => {
          data[c.status] = (data[c.status] || 0) + 1;
      });

      return Object.keys(data)
        .map(status => ({ name: status, value: data[status] }))
        .sort((a, b) => b.value - a.value);
  }, [candidates]);


  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full pb-20">
      
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between group hover:border-orange-200 transition-colors">
            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Avg Time to Fill</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{metrics.avgTimeToFill} <span className="text-sm font-normal text-slate-500">days</span></p>
            </div>
            <div className="bg-orange-50 p-3 rounded-full text-orange-600 group-hover:bg-orange-100 transition-colors"><Clock size={24} /></div>
        </div>
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Fulfillment Rate</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{metrics.fulfillmentRate}%</p>
                <p className="text-xs text-slate-400 mt-1">{metrics.totalFilled} / {metrics.totalRequested} Heads</p>
            </div>
            <div className="bg-green-50 p-3 rounded-full text-green-600"><CheckCircle size={24} /></div>
        </div>
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">SLA Compliance</p>
                <p className={`text-2xl font-bold mt-1 ${metrics.slaRate < 80 ? 'text-orange-600' : 'text-slate-900'}`}>{metrics.slaRate}%</p>
                <p className="text-xs text-slate-400 mt-1">Filled within 45 days</p>
            </div>
            <div className="bg-amber-50 p-3 rounded-full text-amber-600"><AlertTriangle size={24} /></div>
        </div>
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active Candidates</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                    {candidates.filter(c => !['Onboarded', 'Cancelled', 'Offer Rejected'].includes(c.status)).length}
                </p>
            </div>
            {/* Complementary Cool Tone */}
            <div className="bg-sky-50 p-3 rounded-full text-sky-600"><Users size={24} /></div>
        </div>
      </div>

      {/* Row 1: Existing Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Volume Metric */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-80 flex flex-col">
            <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">Candidate Volume Funnel</h3>
                <p className="text-xs text-slate-500">Active movement across current time range</p>
            </div>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={volumeData} margin={{top: 5, right: 30, left: 0, bottom: 5}}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                        <Tooltip cursor={{fill: '#fff7ed'}} />
                        {/* Orange Primary */}
                        <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Demand Metric */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-80 flex flex-col">
             <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">Recruitment Demand</h3>
                <p className="text-xs text-slate-500">Requested vs. Announced Headcount over time</p>
            </div>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={demandData} margin={{top: 5, right: 30, left: 0, bottom: 5}}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Requested" stroke="#64748b" strokeWidth={2} dot={false} />
                        {/* Orange Primary Line */}
                        <Line type="monotone" dataKey="Announced" stroke="#f97316" strokeWidth={2} activeDot={{r: 6, fill: '#f97316'}} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Row 2: New Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
        {/* Open Positions by Department */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-80 flex flex-col">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Open Positions by Dept</h3>
                    <p className="text-xs text-slate-500">Excludes filled & cancelled roles</p>
                </div>
                <div className="bg-orange-50 p-2 rounded-full text-orange-600">
                    <Briefcase size={18} />
                </div>
            </div>
            <div className="flex-1 min-h-0">
                {openPositionsData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={openPositionsData} layout="vertical" margin={{top: 5, right: 30, left: 0, bottom: 5}}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis 
                                dataKey="name" 
                                type="category" 
                                width={120} 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fontSize: 11, fill: '#64748b'}} 
                            />
                            <Tooltip cursor={{fill: '#fff7ed'}} />
                            {/* Orange Primary */}
                            <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <Briefcase size={32} className="mb-2 opacity-50" />
                        <p className="text-sm">No open positions in range</p>
                    </div>
                )}
            </div>
        </div>

        {/* Candidate Status Distribution */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-80 flex flex-col">
            <div className="mb-4 flex items-center justify-between">
                 <div>
                    <h3 className="text-lg font-bold text-slate-800">Candidate Status</h3>
                    <p className="text-xs text-slate-500">Distribution of active statuses</p>
                </div>
                {/* Complementary Slate Icon */}
                <div className="bg-slate-100 p-2 rounded-full text-slate-600">
                    <PieChartIcon size={18} />
                </div>
            </div>
             <div className="flex-1 min-h-0">
                {statusDistData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusDistData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {statusDistData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend 
                                layout="vertical" 
                                verticalAlign="middle" 
                                align="right"
                                wrapperStyle={{fontSize: '11px', lineHeight: '20px'}}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <PieChartIcon size={32} className="mb-2 opacity-50" />
                        <p className="text-sm">No candidate data in range</p>
                    </div>
                )}
            </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;