import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Users, 
  ClipboardCheck, 
  ArrowRight, 
  ShieldCheck, 
  LayoutGrid
} from 'lucide-react';

// Updated interface to accept a "target tab"
interface LandingPageProps {
  onEnter: (targetTab?: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const modules = [
    {
      title: "Vacancies Log",
      subtitle: "Position Management",
      icon: Briefcase,
      color: "text-orange-500",
      bg: "bg-orange-50",
      delay: "delay-100",
      target: "positions" // This tells the app where to go
    },
    {
      title: "Talent Pipeline",
      subtitle: "Candidate Tracking",
      icon: Users,
      color: "text-indigo-500",
      bg: "bg-indigo-50",
      delay: "delay-200",
      target: "candidates"
    },
    {
      title: "Operational Audit",
      subtitle: "Activity Logs",
      icon: ClipboardCheck,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
      delay: "delay-300",
      target: "activities"
    }
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-50 selection:bg-orange-100 selection:text-orange-600 font-sans">
      
      {/* --- Ambient Background (CSS Only) --- */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -right-[5%] w-[600px] h-[600px] rounded-full bg-orange-200/40 blur-[100px] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute -bottom-[10%] -left-[5%] w-[500px] h-[500px] rounded-full bg-slate-300/40 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/60 blur-[80px]" />
      </div>

      {/* --- Content Container --- */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Header / Brand */}
        <div className={`transition-all duration-1000 ease-out transform ${isMounted ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'} mb-12 text-center`}>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 mb-6">
            Recruitment Portal <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
              AFT
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-500 font-light leading-relaxed">
            Recruitment dashboard. Manage vacancies, track candidate pipelines, and view operational activity logs.
          </p>
        </div>

        {/* Command Center Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-16">
          {modules.map((mod, index) => (
            <div 
              key={index}
              onClick={() => onEnter(mod.target)} // Passes specific target
              className={`group cursor-pointer relative p-8 bg-white/70 backdrop-blur-md border border-slate-200/60 rounded-2xl shadow-sm hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 ease-out transform hover:-translate-y-2 ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${mod.delay}`}
            >
              <div className="flex items-start justify-between mb-8">
                <div className={`p-3 rounded-xl ${mod.bg} ${mod.color} transition-transform duration-500 group-hover:scale-110`}>
                  <mod.icon size={28} strokeWidth={1.5} />
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-slate-400">
                  <ArrowRight size={20} />
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-orange-600 transition-colors">
                {mod.title}
              </h3>
              <p className="text-sm text-slate-500 font-medium">
                {mod.subtitle}
              </p>
              <div className="absolute bottom-0 left-8 right-8 h-[2px] bg-slate-100 group-hover:bg-orange-500/30 transition-colors duration-500" />
            </div>
          ))}
        </div>

        {/* Login Portal Action */}
        <div className={`flex flex-col items-center transition-all duration-1000 delay-500 ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <button 
            onClick={() => onEnter('dashboard')} // Defaults to dashboard
            className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-slate-900 rounded-full hover:bg-slate-800 hover:shadow-lg hover:shadow-orange-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 overflow-hidden"
          >
            <span className="relative z-10 flex items-center">
              Enter Secure Workspace
              <LayoutGrid className="ml-2 w-4 h-4 transition-transform group-hover:rotate-180" />
            </span>
            <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent z-0" />
          </button>

          <div className="mt-6 flex items-center space-x-2 text-xs text-slate-400">
            <ShieldCheck size={14} />
            <span>256-bit Encrypted Session • SSO Enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;