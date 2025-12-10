import React, { useState } from 'react';
import { FilterType } from '../types';

interface ControlsProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  onRandom: () => void;
  onToggleSavedView: () => void;
  showSavedOnly: boolean;
  savedCount: number;
  onGenerate: (topic: string) => void;
  onMascot: () => void;
  isGenerating: boolean;
  rankingCount: number;
  onOpenRanking: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ 
  categories, 
  activeCategory, 
  onCategoryChange, 
  onRandom, 
  onToggleSavedView,
  showSavedOnly,
  savedCount,
  onGenerate,
  onMascot,
  isGenerating,
  rankingCount,
  onOpenRanking
}) => {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onGenerate(topic);
      setTopic('');
    }
  };

  return (
    <div className="sticky top-0 z-30 bg-[#FAFAFA]/95 dark:bg-slate-950/95 backdrop-blur-xl pt-4 pb-6 border-b border-slate-200/50 dark:border-slate-800/50 transition-all mb-8 shadow-[0_4px_20px_rgba(0,0,0,0.02)] dark:shadow-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Layout Wrapper */}
        <div className="flex flex-col gap-5 items-center">
          
          {/* Row 1: Filters (Scrollable on mobile, Centered on desktop) */}
          <div className="w-full overflow-x-auto no-scrollbar pb-1 md:pb-0">
            <div className="flex flex-nowrap gap-2 min-w-max md:justify-center px-1">
               <button
                  onClick={() => onCategoryChange(FilterType.ALL)}
                  className={`h-9 px-5 rounded-full text-xs md:text-sm font-medium tracking-tight transition-all duration-200 border flex items-center justify-center ${
                    activeCategory === FilterType.ALL 
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-md transform scale-105' 
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  전체 보기
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => onCategoryChange(cat)}
                    className={`h-9 px-5 rounded-full text-xs md:text-sm font-medium tracking-tight transition-all duration-200 border flex items-center justify-center ${
                      activeCategory === cat 
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-md transform scale-105' 
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
            </div>
          </div>

          {/* Row 2: "The Box" - Unified Container for Input & Buttons */}
          <div className="w-full flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-3">
              
              {/* Generator Input */}
              <form 
                onSubmit={handleSubmit} 
                className="relative w-full sm:w-64 h-11 flex-shrink-0 flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full shadow-sm focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900 focus-within:border-indigo-500 dark:focus-within:border-indigo-400 transition-all m-0"
              >
                 <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="누구를 위한 조언인가요?"
                    disabled={isGenerating}
                    className="w-full h-full pl-5 pr-12 bg-transparent border-none outline-none text-slate-700 dark:text-slate-200 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 leading-none rounded-full"
                  />
                  <button 
                    type="submit"
                    disabled={isGenerating || !topic.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-indigo-600 dark:text-indigo-400 disabled:text-slate-300 dark:disabled:text-slate-700 hover:text-indigo-800 dark:hover:text-indigo-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-full transition-colors"
                  >
                    {isGenerating ? (
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                    )}
                  </button>
              </form>

              {/* Action Buttons */}
              <button 
                onClick={onOpenRanking}
                className={`h-11 px-5 rounded-full transition-all text-sm font-bold tracking-wide flex items-center justify-center gap-2 border whitespace-nowrap leading-none flex-shrink-0 ${
                  rankingCount > 0
                    ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-indigo-600 dark:border-indigo-500 hover:bg-indigo-700 dark:hover:bg-indigo-600 shadow-md'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5">
                   <span className="text-xs">TOP 3</span>
                   <span className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none flex items-center justify-center h-4 min-w-[16px] ${rankingCount > 0 ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
                     {rankingCount}/3
                   </span>
                </div>
              </button>

              <button 
                onClick={onMascot}
                disabled={isGenerating}
                className="h-11 w-11 p-0 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm flex-shrink-0 text-lg"
                title="2026 심판관 소환"
              >
                😒
              </button>

              <button 
                onClick={onRandom}
                className="h-11 w-11 p-0 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm flex-shrink-0"
                title="랜덤 뽑기"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
              </button>
              
              <button 
                onClick={onToggleSavedView}
                className={`h-11 w-11 p-0 rounded-full border flex items-center justify-center shadow-sm flex-shrink-0 transition-colors ${
                  showSavedOnly 
                    ? 'bg-rose-500 dark:bg-rose-600 text-white border-rose-500 dark:border-rose-600 hover:bg-rose-600 dark:hover:bg-rose-700' 
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                title="보관함"
              >
                 <svg className={`w-5 h-5 ${showSavedOnly ? 'fill-current' : 'fill-none'}`} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};