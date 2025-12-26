
import React, { useState, useEffect } from 'react';
import { fetchPlannerForecast } from '../services/genesysService';
import { ForecastData } from '../types';

interface Props {
  queueId: string;
}

const PlannerTab: React.FC<Props> = ({ queueId }) => {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const forecast = await fetchPlannerForecast(queueId);
        setData(forecast);
      } catch (err: any) {
        setError(err.message || 'Forecast retrieval failed');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [queueId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-6">
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-indigo-600 animate-pulse">Analyzing last 14 days of call traffic...</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">Single-Query Engine (In-Memory Processing)</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 p-14 rounded-[3rem] border border-red-100 dark:border-red-900/20 text-center space-y-6">
        <i className="fa-solid fa-triangle-exclamation text-5xl text-red-500"></i>
        <h3 className="text-xl font-black text-red-900 dark:text-red-300 uppercase">Forecast Engine Error</h3>
        <p className="text-sm text-red-700 dark:text-red-400 max-w-md mx-auto">{error}</p>
        <div className="pt-4 border-t border-red-200/30">
          <p className="text-[10px] font-black uppercase text-red-500 opacity-60 tracking-widest">Diagnostic Recommendation</p>
          <p className="text-[9px] font-bold text-slate-500 mt-1">Verify Genesys Cloud UAE (mec1.pure.cloud) OAuth credentials and Analytics permissions.</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const now = new Date();
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getTime() + (i * 24 * 60 * 60 * 1000));
    days.push(d);
  }

  const hours = [9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,0,1,2];

  const getIntensityColor = (required: number, maxRequired: number) => {
    if (required <= 0) return 'bg-slate-50 dark:bg-slate-800 text-slate-400';
    const ratio = required / maxRequired;
    if (ratio > 0.7) return 'bg-red-500 text-white shadow-lg shadow-red-500/20';
    if (ratio > 0.3) return 'bg-amber-400 text-slate-900 shadow-lg shadow-amber-400/20';
    return 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20';
  };

  const maxRequired = Math.max(...data.intervals.map(i => i.requiredAgents), 1);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="bg-indigo-900/5 dark:bg-indigo-900/20 p-8 rounded-[3rem] border border-indigo-100 dark:border-indigo-900/30 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-5">
           <div className="w-14 h-14 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl">
              <i className="fa-solid fa-calendar-check text-2xl"></i>
           </div>
           <div>
              <p className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-widest leading-none">Intelligence Engine</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase mt-1 tracking-tight">Staffing Planner</h3>
           </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
           <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              <span className="text-[9px] font-black uppercase text-slate-500">Low Demand</span>
           </div>
           <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
              <span className="text-[9px] font-black uppercase text-slate-500">Moderate</span>
           </div>
           <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
              <span className="text-[9px] font-black uppercase text-slate-500">Peak Risk</span>
           </div>
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl bg-white dark:bg-slate-900">
        <table className="w-full border-collapse text-left min-w-[900px]">
          <thead>
            <tr>
              <th className="p-8 bg-slate-50 dark:bg-slate-800/60 sticky left-0 z-20 border-b border-r border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Baghdad Interval</p>
              </th>
              {days.map((d, i) => (
                <th key={i} className="p-8 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-center">
                  <p className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-tighter mb-1">
                    {d.toLocaleDateString('en-US', { weekday: 'long' })}
                  </p>
                  <p className="text-base font-black text-slate-900 dark:text-white">
                    {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hours.map((h, hIdx) => {
              const displayHour = `${h.toString().padStart(2, '0')}:00 - ${(h === 23 ? 0 : h + 1).toString().padStart(2, '0')}:00`;
              return (
                <tr key={hIdx} className="group">
                  <td className="p-6 bg-slate-50 dark:bg-slate-800/40 sticky left-0 z-10 border-r border-slate-100 dark:border-slate-800 font-black text-[10px] text-slate-500 uppercase tracking-widest group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/10 transition-colors">
                    {displayHour}
                  </td>
                  {days.map((d, dIdx) => {
                    const dow = d.getDay();
                    const interval = data.intervals.find(i => i.dayOfWeek === dow && i.hour === h);
                    const required = interval?.requiredAgents || 0;
                    
                    return (
                      <td key={dIdx} className="p-3 border-b border-slate-100 dark:border-slate-800">
                        <div className={`w-full py-5 rounded-[1.5rem] flex flex-col items-center justify-center transition-transform hover:scale-105 ${getIntensityColor(required, maxRequired)}`}>
                          <span className="text-xl font-black tracking-tighter">{required}</span>
                          <span className="text-[8px] font-bold uppercase opacity-60">FTE Required</span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/40 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 space-y-6">
        <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] flex items-center gap-2">
          <i className="fa-solid fa-circle-info text-indigo-500"></i> Engineering Assumptions
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-1">
            <p className="text-[8px] font-black text-slate-400 uppercase">Traffic Intensity Logic</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Answered Call Volume Modeling</p>
          </div>
          <div className="space-y-1">
            <p className="text-[8px] font-black text-slate-400 uppercase">Fixed Shrinkage</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">30% Overhead applied to Intensity</p>
          </div>
          <div className="space-y-1">
            <p className="text-[8px] font-black text-slate-400 uppercase">Sync Logic</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Baghdad Business Shift (09:00-03:00)</p>
          </div>
          <div className="space-y-1">
            <p className="text-[8px] font-black text-slate-400 uppercase">Sample History</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Last 14 Full Operating Cycles</p>
          </div>
        </div>
        <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
           <p className="text-[9px] text-slate-500 italic">
            * This roster is a planning aid. Actual staffing should account for local labor laws, breaks, and training sessions not captured in historical call intensity. 
            Generated at {new Date(data.generatedAt).toLocaleString()} for horizonscope-cx2.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlannerTab;
