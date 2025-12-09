import React, { useEffect, useState, useRef } from 'react';
import { Flashcard } from '../types';

interface ModalProps {
  card: Flashcard | null;
  onClose: () => void;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
}

declare global {
  interface Window {
    html2canvas: any;
  }
}

export const Modal: React.FC<ModalProps> = ({ card, onClose, isSaved = false, onToggleSave }) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (card) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      setIsVisible(false);
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [card]);

  const handleDownload = async () => {
    if (!cardRef.current || !window.html2canvas) return;
    
    try {
      const canvas = await window.html2canvas(cardRef.current, {
        scale: 3, // High resolution
        backgroundColor: null, // Transparent to respect CSS background
        useCORS: true, 
        logging: false,
      });
      
      const link = document.createElement('a');
      link.download = `2026-ValueCard-${card?.word}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Failed to download image", err);
      alert("이미지 저장에 실패했습니다.");
    }
  };

  if (!card) return null;

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="absolute inset-0 bg-slate-900/70 dark:bg-black/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      <div className={`relative w-full max-w-sm transition-all duration-300 ${isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-8'}`}>
        
        {/* Card Content - Wrapped for Capture */}
        <div ref={cardRef} className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-900 dark:to-slate-800 rounded-[24px] shadow-2xl overflow-hidden aspect-[3/4] p-8 flex flex-col items-center text-center relative border border-white/50 dark:border-slate-700/50">
           {/* Decorative Corners */}
           <div className="absolute top-6 left-6 w-3 h-3 border-t border-l border-slate-300 dark:border-slate-600 rounded-tl-[1px]"></div>
           <div className="absolute top-6 right-6 w-3 h-3 border-t border-r border-slate-300 dark:border-slate-600 rounded-tr-[1px]"></div>
           <div className="absolute bottom-6 left-6 w-3 h-3 border-b border-l border-slate-300 dark:border-slate-600 rounded-bl-[1px]"></div>
           <div className="absolute bottom-6 right-6 w-3 h-3 border-b border-r border-slate-300 dark:border-slate-600 rounded-br-[1px]"></div>

           <div className="flex-1 flex flex-col items-center justify-center w-full">
             <div className="mb-5">
                <span className="inline-block px-3 py-1 text-[11px] tracking-widest text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-full bg-white/60 dark:bg-slate-800/50">
                  {card.category}
                </span>
             </div>

            {/* Image or Emoji */}
            {card.imageUrl ? (
              <div className="mb-6 w-36 h-36 rounded-full overflow-hidden shadow-lg border-4 border-white dark:border-slate-700 shrink-0">
                <img src={card.imageUrl} alt={card.word} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="text-6xl mb-6 opacity-90 drop-shadow-sm">{card.emoji}</div>
            )}

             <h2 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 dark:text-white mb-6 break-keep leading-tight">
               {card.word}
             </h2>

             <div className="w-10 border-t border-slate-800 dark:border-slate-400 mb-6"></div>

             <p className="text-base md:text-lg text-slate-700 dark:text-slate-300 leading-relaxed font-serif font-light break-keep px-2">
               {card.definition}
             </p>
           </div>

           <div className="mt-6 text-xs font-mono text-slate-400 dark:text-slate-500 tracking-[0.2em]">
             NO. {card.number.toString().padStart(2, '0')}
           </div>
        </div>

        {/* Floating Action Buttons (Outside the capture area) */}
        <div className="absolute top-0 -right-16 flex flex-col gap-3">
          <button 
            onClick={onClose}
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all shadow-lg hover:scale-110"
            title="닫기"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {onToggleSave && (
            <button 
              onClick={() => onToggleSave(card.id)}
              className={`p-3 rounded-full backdrop-blur-md transition-all shadow-lg hover:scale-110 ${
                  isSaved 
                  ? 'bg-rose-500 text-white hover:bg-rose-600' 
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
              title={isSaved ? "보관함에서 제거" : "보관함에 담기"}
            >
              <svg 
                className={`w-6 h-6 ${isSaved ? 'fill-current' : 'fill-transparent stroke-current'}`} 
                viewBox="0 0 24 24" 
                strokeWidth="1.5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          )}

          <button 
            onClick={handleDownload}
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all shadow-lg hover:scale-110"
            title="이미지로 저장"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
        </div>
        
      </div>
    </div>
  );
};