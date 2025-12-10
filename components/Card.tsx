import React from 'react';
import { Flashcard } from '../types';

interface CardProps {
  card: Flashcard;
  onClick: (card: Flashcard) => void;
  isSaved?: boolean;
  onToggleSave?: (id: string, e: React.MouseEvent) => void;
  rankIndex?: number; // 1-based index, if undefined/null -> not in rank list
  onToggleRank?: (card: Flashcard, e: React.MouseEvent) => void;
  style?: React.CSSProperties;
}

// Helper for category-based theming (Spicy Version)
const getCategoryColor = (category: string) => {
  // Fact / Reality / Intelligence -> Blue/Cold
  if (category.includes('지능') || category.includes('팩트') || category.includes('현실') || category.includes('객관')) 
    return 'group-hover:border-blue-400 dark:group-hover:border-blue-600 group-hover:shadow-blue-100/50 dark:group-hover:shadow-blue-900/30';
  
  // Warning / Stop / Cut off -> Red/Rose
  if (category.includes('손절') || category.includes('경고') || category.includes('참교육') || category.includes('금지')) 
    return 'group-hover:border-rose-400 dark:group-hover:border-rose-600 group-hover:shadow-rose-100/50 dark:group-hover:shadow-rose-900/30';
  
  // Mental / Silence / Peace -> Purple/Violet
  if (category.includes('정신') || category.includes('침묵') || category.includes('마음')) 
    return 'group-hover:border-violet-400 dark:group-hover:border-violet-600 group-hover:shadow-violet-100/50 dark:group-hover:shadow-violet-900/30';
  
  // Social / Distance -> Green/Emerald
  if (category.includes('사회') || category.includes('거리') || category.includes('예절')) 
    return 'group-hover:border-emerald-400 dark:group-hover:border-emerald-600 group-hover:shadow-emerald-100/50 dark:group-hover:shadow-emerald-900/30';
  
  // Self-reflection / Awakening -> Amber/Orange
  if (category.includes('성찰') || category.includes('주제') || category.includes('깨달음')) 
    return 'group-hover:border-amber-400 dark:group-hover:border-amber-600 group-hover:shadow-amber-100/50 dark:group-hover:shadow-amber-900/30';

  return 'group-hover:border-slate-400 dark:group-hover:border-slate-500 group-hover:shadow-slate-200/50 dark:group-hover:shadow-slate-800/30';
};

export const Card: React.FC<CardProps> = ({ 
  card, 
  onClick, 
  isSaved = false, 
  onToggleSave, 
  rankIndex,
  onToggleRank,
  style 
}) => {
  const themeClass = getCategoryColor(card.category);
  const isRanked = rankIndex !== undefined && rankIndex !== null;

  return (
    <div 
      onClick={() => onClick(card)}
      style={style}
      className={`group relative bg-gradient-to-br from-white to-slate-100/50 dark:from-slate-900 dark:to-slate-800 rounded-2xl shadow-[0_6px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.5)] hover:-translate-y-1 border border-slate-200/80 dark:border-slate-700/60 cursor-pointer transition-all duration-300 flex flex-col items-center text-center p-6 aspect-[3/4] animate-fade-in-up opacity-0 ${themeClass}`}
    >
      {/* Rank Button (Top Left) */}
      <button
        onClick={(e) => onToggleRank && onToggleRank(card, e)}
        className={`absolute top-4 left-4 z-10 p-2 rounded-full transition-all focus:outline-none ${
          isRanked 
            ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:scale-110' 
            : 'text-slate-300 dark:text-slate-600 hover:text-indigo-500 dark:hover:text-indigo-400 hover:scale-110'
        }`}
        title={isRanked ? "순위에서 제거" : "우선순위 5에 추가"}
      >
        {isRanked ? (
          <span className="font-bold text-sm w-5 h-5 flex items-center justify-center leading-none">{rankIndex}</span>
        ) : (
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
             <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
          </svg>
        )}
      </button>

      {/* Save Button (Top Right) */}
      <button 
        onClick={(e) => onToggleSave && onToggleSave(card.id, e)}
        className="absolute top-4 right-4 z-10 p-2 text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 hover:scale-110 transition-all focus:outline-none"
        title={isSaved ? "보관함에서 제거" : "보관함에 담기"}
      >
        <svg 
          className={`w-6 h-6 drop-shadow-sm ${isSaved ? 'fill-rose-500 text-rose-500 dark:fill-rose-400 dark:text-rose-400' : 'fill-transparent stroke-current'}`} 
          viewBox="0 0 24 24" 
          strokeWidth="1.5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>

      {/* Top Corners */}
      <div className="absolute top-5 left-5 w-2 h-2 border-t border-l border-slate-300 dark:border-slate-600 group-hover:border-current transition-colors rounded-tl-[1px] opacity-70"></div>
      <div className="absolute top-5 right-5 w-2 h-2 border-t border-r border-slate-300 dark:border-slate-600 group-hover:border-current transition-colors rounded-tr-[1px] opacity-70"></div>
      
      {/* Bottom Corners */}
      <div className="absolute bottom-5 left-5 w-2 h-2 border-b border-l border-slate-300 dark:border-slate-600 group-hover:border-current transition-colors rounded-bl-[1px] opacity-70"></div>
      <div className="absolute bottom-5 right-5 w-2 h-2 border-b border-r border-slate-300 dark:border-slate-600 group-hover:border-current transition-colors rounded-br-[1px] opacity-70"></div>

      <div className="flex-1 flex flex-col items-center justify-center w-full px-1 mt-2">
        
        {/* Image or Emoji */}
        {card.imageUrl ? (
          <div className="mb-5 w-24 h-24 rounded-full overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700 group-hover:shadow-md transition-shadow shrink-0">
             <img src={card.imageUrl} alt={card.word} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="text-4xl mb-5 opacity-90 transition-transform group-hover:scale-110 duration-300 drop-shadow-sm">{card.emoji}</div>
        )}

        <h3 className="text-2xl md:text-3xl font-serif font-bold text-slate-800 dark:text-slate-100 mb-5 transition-colors break-keep leading-snug">
          {card.word}
        </h3>
        
        <div className="w-8 border-t border-slate-300 dark:border-slate-600 group-hover:w-12 transition-all duration-300 mb-5"></div>
        
        <p className="text-xs md:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed font-normal px-1 break-keep">
          {card.definition}
        </p>
      </div>
      
      <div className="mt-auto pt-2 text-[10px] font-mono font-medium text-slate-300 dark:text-slate-600 tracking-widest">
        NO. {card.number.toString().padStart(2, '0')}
      </div>
    </div>
  );
};
