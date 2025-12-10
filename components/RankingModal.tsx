import React, { useRef, useState, useEffect } from 'react';
import { Flashcard } from '../types';

interface RankingModalProps {
  isOpen: boolean;
  onClose: () => void;
  rankingList: Flashcard[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (card: Flashcard) => void;
}

export const RankingModal: React.FC<RankingModalProps> = ({ 
  isOpen, 
  onClose, 
  rankingList, 
  onReorder,
  onRemove
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Reset confirmation state when opening/closing
  useEffect(() => {
    if (isOpen) {
      setIsConfirmed(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    if (!listRef.current || !window.html2canvas) return;
    setIsCapturing(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await window.html2canvas(listRef.current, {
        scale: 2, 
        backgroundColor: null,
        useCORS: true,
        logging: false,
      });
      
      const link = document.createElement('a');
      link.download = `2026-TOP3-List.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Failed to download ranking", err);
      alert("이미지 저장에 실패했습니다.");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleConfirm = () => {
    setIsConfirmed(true);
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    // Simple data set for compatibility
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    
    if (draggedIndex !== dropIndex) {
      onReorder(draggedIndex, dropIndex);
    }
    setDraggedIndex(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
      <div className="absolute inset-0 bg-slate-900/70 dark:bg-black/80 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className={`relative w-full ${isConfirmed ? 'max-w-2xl' : 'max-w-lg'} bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col transition-all duration-500`}>
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-10">
          <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span className="text-rose-500">♛</span>
            2026 TOP 3
          </h2>
          {!isConfirmed && (
             <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
          )}
        </div>

        {/* Content Area */}
        <div className="overflow-y-auto p-6 flex-1 bg-slate-50 dark:bg-slate-950">
          
          {/* View 1: Selection List (Before Confirm) */}
          {!isConfirmed && (
            <div className="flex flex-col h-full">
              <div className="flex-1 space-y-4 mb-8">
                  {rankingList.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 dark:text-slate-600 text-sm border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                      <p className="mb-2 text-2xl">🫥</p>
                      선택된 카드가 없습니다.<br/>
                      메인 화면에서 '+' 버튼을 눌러<br/>
                      최대 3개를 선택하세요.
                    </div>
                  ) : (
                    rankingList.map((card, index) => (
                      <div key={card.id} className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 relative group shadow-sm">
                        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full font-bold text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{card.emoji}</span>
                            <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate">{card.word}</h4>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-1">
                            {card.definition}
                          </p>
                        </div>
                        <button 
                             onClick={() => onRemove(card)}
                             className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                             title="삭제"
                        >
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))
                  )}
              </div>

              {/* Confirm Button */}
              {rankingList.length === 3 && (
                <div className="animate-fade-in-up">
                  <button 
                    onClick={handleConfirm}
                    className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-lg shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <span>TOP 3 확정하고 확인하기</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </button>
                  <p className="text-center text-xs text-slate-500 mt-3">확정 후 순서를 변경할 수 있습니다.</p>
                </div>
              )}
            </div>
          )}

          {/* View 2: Reveal & Reorder (After Confirm) */}
          {isConfirmed && (
             <div ref={listRef} className={`bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 relative animate-fade-in-up ${isCapturing ? 'p-10 scale-100' : ''}`}>
                 
                 {/* Header for Capture */}
                 <div className="text-center mb-8">
                    <div className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] tracking-widest font-bold mb-2 text-slate-500 dark:text-slate-400">
                      2026 REALITY CHECK
                    </div>
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-slate-900 dark:text-white">
                      올해의 3대장
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                      {isCapturing ? "FlashMind 2026 Spicy Ver." : "카드를 드래그해서 순서를 바꿀 수 있습니다."}
                    </p>
                 </div>

                 {/* The 3 Slots */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-4 relative z-0">
                    {[0, 1, 2].map((slotIndex) => {
                       const card = rankingList[slotIndex];
                       // Rank 1 is special visually
                       const isRank1 = slotIndex === 0;
                       
                       return (
                         <div 
                           key={slotIndex}
                           className={`relative flex flex-col rounded-xl transition-all duration-300 ${isRank1 ? 'order-first md:order-2 md:-mt-4 z-10' : 'md:mt-4 md:order-1'}`}
                           onDragOver={handleDragOver}
                           onDrop={(e) => handleDrop(e, slotIndex)}
                         >
                           {/* Rank Label */}
                           <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold shadow-sm z-20 border ${
                             isRank1 
                               ? 'bg-amber-400 text-amber-900 border-amber-300' 
                               : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                           }`}>
                             {slotIndex + 1}위
                           </div>

                           {/* The Card Slot */}
                           <div 
                             className={`
                               group relative flex-1 flex flex-col items-center p-5 text-center rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing
                               ${isRank1 
                                  ? 'bg-gradient-to-b from-amber-50 to-white dark:from-slate-800 dark:to-slate-900 border-amber-200 dark:border-amber-900/50 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/10' 
                                  : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 shadow-sm'}
                               ${draggedIndex === slotIndex ? 'opacity-50 scale-95 border-dashed border-indigo-400' : ''}
                             `}
                             draggable={!isCapturing}
                             onDragStart={(e) => handleDragStart(e, slotIndex)}
                           >
                              <div className="text-4xl mb-3">{card.emoji}</div>
                              <h4 className={`font-serif font-bold mb-2 break-keep ${isRank1 ? 'text-xl text-slate-900 dark:text-white' : 'text-lg text-slate-800 dark:text-slate-100'}`}>
                                {card.word}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                                {card.definition}
                              </p>
                              <div className="mt-auto pt-4 w-full">
                                <div className={`h-1 w-8 mx-auto rounded-full ${isRank1 ? 'bg-amber-300' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                              </div>
                           </div>
                         </div>
                       );
                    })}
                 </div>

             </div>
          )}

        </div>

        {/* Footer Actions (Only visible in confirmed view) */}
        {isConfirmed && (
          <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-between gap-3">
            <button 
               onClick={() => setIsConfirmed(false)}
               className="px-5 py-2.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              다시 선택
            </button>
            <div className="flex gap-2">
              <button 
                onClick={onClose}
                className="px-5 py-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
              >
                닫기
              </button>
              <button 
                 onClick={handleDownload}
                 className="px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 transition-all flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                저장
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};