import React, { useState, useEffect, useMemo } from 'react';
import { Card } from './components/Card';
import { Modal } from './components/Modal';
import { Controls } from './components/Controls';
import { RankingModal } from './components/RankingModal';
import { Flashcard, FilterType } from './types';
import { generateFlashcards, generateMascotCard } from './services/geminiService';

// Initial data: Spicy/Diss version
const INITIAL_CARDS: Flashcard[] = [
  { id: '1', number: 1, word: '눈치', definition: '어디 가서 돈 주고도 못 사는 필수 지능.', category: '필수 지능', emoji: '👀' },
  { id: '2', number: 2, word: '침묵', definition: '당신이 입을 다물 때 세상은 조금 더 평화로워집니다.', category: '사회적 예절', emoji: '🤫' },
  { id: '3', number: 3, word: '거울', definition: '남 지적하기 전에 먼저 들여다봐야 할 도구.', category: '자기 객관화', emoji: '🪞' },
  { id: '4', number: 4, word: '손절', definition: '서로의 정신 건강을 위한 최고의 선물.', category: '정신 건강', emoji: '✂️' },
  { id: '5', number: 5, word: '겸손', definition: '당신 빼고 모두가 아는 당신의 진짜 위치.', category: '자기 성찰', emoji: '📉' },
  { id: '6', number: 6, word: '착각', definition: '자유지만, 감당은 당신의 몫.', category: '팩트 폭격', emoji: '😵‍💫' },
  { id: '7', number: 7, word: '오지랖', definition: '네 인생이나 신경 쓰라는 신의 계시.', category: '사회적 거리두기', emoji: '🤷' },
  { id: '8', number: 8, word: '인내심', definition: '당신을 마주하는 사람들의 숨은 노력.', category: '사회적 예절', emoji: '🧘' },
  { id: '9', number: 9, word: '퇴사', definition: '회사가 당신에게 바라는 은밀한 소망.', category: '팩트 폭격', emoji: '🚪' },
  { id: '10', number: 10, word: '현실', definition: '상상 속의 당신과 실제 당신의 괴리.', category: '자기 객관화', emoji: '📉' },
  { id: '11', number: 11, word: '빈말', definition: '영혼 없이 던지는 사회생활 생존 키트.', category: '사회 생활', emoji: '😶' },
  { id: '12', number: 12, word: '연락두절', definition: '당신을 향한 가장 정중한 거절.', category: '사회적 거리두기', emoji: '📵' },
  { id: '13', number: 13, word: '주제파악', definition: '올해 당신이 이뤄야 할 유일한 목표.', category: '필수 지능', emoji: '🧠' },
  { id: '14', number: 14, word: '꼰대', definition: '나이는 먹었지만 존경은 못 먹은 상태.', category: '팩트 폭격', emoji: '🧟' },
  { id: '15', number: 15, word: '배려', definition: '당신이 평생 받아만 보고 해본 적 없는 것.', category: '사회적 예절', emoji: '🎁' },
  { id: '16', number: 16, word: '자존감', definition: '근거가 있어야 인정받는 것.', category: '자기 성찰', emoji: '🧱' },
  { id: '17', number: 17, word: '책임', definition: '떠넘기기 바쁜 당신이 져야 할 무게.', category: '성인 교육', emoji: '⚖️' },
  { id: '18', number: 18, word: '허세', definition: '속이 빈 강정일수록 소리가 요란한 법.', category: '팩트 폭격', emoji: '🎈' },
  { id: '19', number: 19, word: '사과', definition: '변명 빼고 미안함만 담아야 하는 것.', category: '기본 소양', emoji: '🍎' },
  { id: '20', number: 20, word: '철', definition: '무거워서 아직도 못 든 것.', category: '정신 개조', emoji: '🏗️' },
];

const App: React.FC = () => {
  // Initialize state with lazy initializers to read from localStorage
  const [cards, setCards] = useState<Flashcard[]>(() => {
    try {
      const savedCards = localStorage.getItem('flashmind_cards_spicy');
      if (savedCards) {
        return JSON.parse(savedCards);
      }
    } catch (e) {
      console.error("Failed to load cards from storage", e);
    }
    return INITIAL_CARDS;
  });

  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('flashmind_saved_ids_spicy');
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load saved IDs from storage", e);
    }
    return new Set();
  });

  // Ranking List State (IDs)
  const [rankingList, setRankingList] = useState<Flashcard[]>(() => {
    try {
      // Changed key to v2 for Top 3 migration
      const saved = localStorage.getItem('flashmind_ranking_spicy_v2');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load ranking from storage", e);
    }
    return [];
  });

  const [isRankingOpen, setIsRankingOpen] = useState(false);

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('flashmind_dark_mode');
      if (saved !== null) {
        return JSON.parse(saved);
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [selectedCard, setSelectedCard] = useState<Flashcard | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>(FilterType.ALL);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);

  // Persistence Effects
  useEffect(() => {
    try {
      localStorage.setItem('flashmind_cards_spicy', JSON.stringify(cards));
    } catch (e) {
      console.error("Failed to save cards to storage", e);
    }
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem('flashmind_saved_ids_spicy', JSON.stringify(Array.from(savedIds)));
    } catch (e) {
      console.error("Failed to save saved IDs to storage", e);
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('flashmind_ranking_spicy_v2', JSON.stringify(rankingList));
    } catch (e) {
      console.error("Failed to save ranking to storage", e);
    }
  }, [rankingList]);

  // Dark Mode Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('flashmind_dark_mode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  // Derive categories from current cards for the filter bar
  const categories = useMemo(() => {
    return Array.from(new Set(cards.map(card => card.category)));
  }, [cards]);

  // Filter logic
  const filteredCards = useMemo(() => {
    let result = cards;
    
    // 1. Filter by category
    if (activeCategory !== FilterType.ALL) {
      result = result.filter(card => card.category === activeCategory);
    }

    // 2. Filter by Saved status if enabled
    if (showSavedOnly) {
      result = result.filter(card => savedIds.has(card.id));
    }

    return result;
  }, [cards, activeCategory, showSavedOnly, savedIds]);

  const handleGenerate = async (topic: string) => {
    setIsGenerating(true);
    setError(null);
    try {
      const newCards = await generateFlashcards(topic);
      // Append new cards to existing ones, re-indexing numbers based on total count
      const startNumber = cards.length + 1;
      const reIndexedNewCards = newCards.map((c, i) => ({
        ...c,
        number: startNumber + i
      }));
      
      setCards(prev => {
        return [...prev, ...reIndexedNewCards];
      });

      setActiveCategory(FilterType.ALL);
      setShowSavedOnly(false);
    } catch (e) {
      setError("Failed to generate cards. Please check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMascot = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const mascotCard = await generateMascotCard();
      mascotCard.number = cards.length + 1;
      
      setCards(prev => [...prev, mascotCard]);
      setSelectedCard(mascotCard);
      setActiveCategory(FilterType.ALL);
      setShowSavedOnly(false);
    } catch (e) {
      setError("Failed to generate mascot card. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRandom = () => {
    const pool = filteredCards.length > 0 ? filteredCards : cards;
    if (pool.length === 0) return;
    const randomIndex = Math.floor(Math.random() * pool.length);
    setSelectedCard(pool[randomIndex]);
  };

  const toggleSave = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleToggleSavedView = () => {
    setShowSavedOnly(prev => !prev);
  };

  // Ranking Handlers (Top 3)
  const handleToggleRanking = (card: Flashcard, e: React.MouseEvent) => {
    e.stopPropagation();
    setRankingList(prev => {
      const exists = prev.find(c => c.id === card.id);
      if (exists) {
        return prev.filter(c => c.id !== card.id);
      } else {
        if (prev.length >= 3) {
          alert("TOP 3는 최대 3개까지만 선택할 수 있습니다.");
          return prev;
        }
        return [...prev, card];
      }
    });
  };

  const handleReorderRanking = (fromIndex: number, toIndex: number) => {
    setRankingList(prev => {
      const newList = [...prev];
      const [moved] = newList.splice(fromIndex, 1);
      newList.splice(toIndex, 0, moved);
      return newList;
    });
  };

  const handleRemoveFromRanking = (card: Flashcard) => {
    setRankingList(prev => prev.filter(c => c.id !== card.id));
  };

  const getRankIndex = (cardId: string) => {
    const index = rankingList.findIndex(c => c.id === cardId);
    return index !== -1 ? index + 1 : undefined;
  };

  // Close modal on escape key
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedCard(null);
        setIsRankingOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <div className="min-h-screen pb-20 font-sans text-slate-900 dark:text-slate-100 bg-[#FAFAFA] dark:bg-slate-950 transition-colors duration-300">
      
      {/* Header Section */}
      <header className="relative pt-20 pb-10 px-4 text-center animate-fade-in-up">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(prev => !prev)}
          className="absolute top-6 right-6 p-2.5 rounded-full bg-white dark:bg-slate-800 text-slate-500 dark:text-amber-400 shadow-md hover:scale-110 transition-transform border border-slate-200 dark:border-slate-700"
          title={isDarkMode ? "라이트 모드" : "다크 모드"}
        >
          {isDarkMode ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
          )}
        </button>

        <div className="inline-block px-4 py-1.5 mb-6 text-[11px] font-bold tracking-[0.2em] text-white border border-slate-900 dark:border-indigo-500 rounded-full uppercase bg-slate-900 dark:bg-slate-900 shadow-md ring-2 ring-transparent dark:ring-indigo-500/30">
          2026 Spicy Words
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-slate-900 dark:text-white mb-6 tracking-tight leading-tight">
          2026년, <span className="text-rose-600 dark:text-rose-400">너에게 필요한 단어</span>
        </h1>
        <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 font-light max-w-2xl mx-auto leading-relaxed break-keep">
          곱게 포장해서 전하는 우아한 <span className="font-semibold text-rose-600 dark:text-rose-400">팩트 폭격.</span><br/>
          <strong>TOP 3</strong> 카드를 선정해 올해의 정신 개조를 시작하세요.
        </p>
      </header>

      {/* Control Bar */}
      <Controls 
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onRandom={handleRandom}
        onToggleSavedView={handleToggleSavedView}
        showSavedOnly={showSavedOnly}
        savedCount={savedIds.size}
        onGenerate={handleGenerate}
        onMascot={handleMascot}
        isGenerating={isGenerating}
        rankingCount={rankingList.length}
        onOpenRanking={() => setIsRankingOpen(true)}
      />

      {/* Info Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 mt-2 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-4 text-xs md:text-sm text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.02)] text-center transition-colors">
          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <p>카드의 <span className="inline-block align-middle w-4 h-4 bg-indigo-600 rounded-full text-[10px] text-white leading-none pt-0.5 mx-1 font-bold">+</span> 버튼을 눌러 TOP 3를 선정하세요.</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Error Message */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-900/50 rounded-xl flex items-center justify-center gap-2 text-sm shadow-sm animate-fade-in-up">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            {error}
          </div>
        )}

        {/* Empty State */}
        {filteredCards.length === 0 && !isGenerating && (
           <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 shadow-sm mx-auto max-w-2xl animate-fade-in-up">
             <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-800 mb-6 text-slate-300 dark:text-slate-600">
               {showSavedOnly ? (
                 <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
               ) : (
                 <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
               )}
             </div>
             <h3 className="text-xl font-serif text-slate-900 dark:text-white mb-2 font-medium">
               {showSavedOnly ? "아직 보관함이 비어있어요" : "해당하는 단어가 없습니다"}
             </h3>
             <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">
               {showSavedOnly ? "마음에 드는 단어 카드의 하트를 눌러주세요." : "다른 카테고리를 선택하거나 새로운 주제를 입력해보세요."}
             </p>
             {showSavedOnly && (
               <button 
                 onClick={() => setShowSavedOnly(false)}
                 className="px-6 py-2.5 bg-slate-900 dark:bg-indigo-600 text-white rounded-full text-sm font-medium hover:bg-slate-800 dark:hover:bg-indigo-500 transition-all hover:shadow-lg"
               >
                 모든 단어 보러가기
               </button>
             )}
           </div>
        )}

        {/* Grid Layout */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6 lg:gap-8">
          {filteredCards.map((card, index) => (
            <Card 
              key={card.id} 
              card={card} 
              onClick={setSelectedCard}
              isSaved={savedIds.has(card.id)}
              onToggleSave={toggleSave}
              rankIndex={getRankIndex(card.id)}
              onToggleRank={handleToggleRanking}
              style={{ animationDelay: `${index * 50}ms` }}
            />
          ))}
        </div>
      </main>

      {/* Modal Overlay */}
      <Modal 
        card={selectedCard} 
        onClose={() => setSelectedCard(null)} 
        isSaved={selectedCard ? savedIds.has(selectedCard.id) : false}
        onToggleSave={toggleSave}
      />

      {/* Ranking Modal */}
      <RankingModal
        isOpen={isRankingOpen}
        onClose={() => setIsRankingOpen(false)}
        rankingList={rankingList}
        onReorder={handleReorderRanking}
        onRemove={handleRemoveFromRanking}
      />

    </div>
  );
};

export default App;