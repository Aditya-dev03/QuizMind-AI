import React, { useRef, useEffect } from 'react';
import type { Question } from '../../data/mockQuiz';

interface QuizSidebarProps {
  questions: Question[];
  currentQuestionIndex: number;
  answers: Record<string, string>;
  markedForReview: Record<string, boolean>;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
}

const QuizSidebar: React.FC<QuizSidebarProps> = ({ 
  questions, 
  currentQuestionIndex, 
  answers, 
  markedForReview,
  onNavigate,
  onSubmit
}) => {
  const answeredCount = Object.keys(answers).length;
  const markedCount = Object.keys(markedForReview).filter(k => markedForReview[k]).length;
  const progress = (answeredCount / questions.length) * 100;
  const isLargeQuiz = questions.length > 20;
  const gridRef = useRef<HTMLDivElement>(null);
  const activeButtonRef = useRef<HTMLButtonElement>(null);

  // Auto-scroll the grid so the current question button is visible
  useEffect(() => {
    if (activeButtonRef.current && gridRef.current) {
      activeButtonRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentQuestionIndex]);

  return (
    <div className="w-full lg:w-72 flex-shrink-0 bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex flex-col sticky top-24 max-h-[calc(100vh-6rem)] overflow-hidden">
      <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4 flex-shrink-0">Quiz Progress</h3>
      
      <div className="mb-4 flex-shrink-0">
        <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400 mb-2">
          <span>{answeredCount} of {questions.length} answered</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-zinc-100 dark:bg-white/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        {isLargeQuiz && (
          <div className="flex gap-3 mt-2 text-xs text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-yellow-400 inline-block" />
              {markedCount} marked
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-zinc-300 dark:bg-zinc-600 inline-block" />
              {questions.length - answeredCount} remaining
            </span>
          </div>
        )}
      </div>

      {/* Scrollable grid */}
      <div
        ref={gridRef}
        className={`grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2 mb-4 overflow-y-auto flex-1 pr-1 scrollbar-thin ${isLargeQuiz ? 'max-h-64' : ''}`}
      >
        {questions.map((q, idx) => {
          const isAnswered = !!answers[q.id];
          const isMarked = markedForReview[q.id];
          const isCurrent = currentQuestionIndex === idx;

          let statusClass = "bg-zinc-100 text-zinc-500 border-transparent dark:bg-white/5 dark:text-zinc-400";
          if (isCurrent) statusClass = "bg-purple-100 text-purple-700 border-purple-500 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500";
          else if (isMarked) statusClass = "bg-yellow-100 text-yellow-700 border-yellow-400 dark:bg-yellow-500/20 dark:text-yellow-300 dark:border-yellow-500/50";
          else if (isAnswered) statusClass = "bg-green-100 text-green-700 border-green-400 dark:bg-green-500/20 dark:text-green-300 dark:border-green-500/50";

          return (
            <button
              key={q.id}
              ref={isCurrent ? activeButtonRef : null}
              onClick={() => onNavigate(idx)}
              className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center font-bold text-sm transition-all hover:opacity-80 ${statusClass}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400 mb-4 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-100 border border-green-400 dark:bg-green-500/20 dark:border-green-500/50" /> Answered
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-400 dark:bg-yellow-500/20 dark:border-yellow-500/50" /> Marked for Review
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-zinc-100 dark:bg-white/5" /> Unanswered
        </div>
      </div>

      <button 
        onClick={onSubmit}
        className="w-full bg-zinc-900 dark:bg-white text-white dark:text-black py-4 rounded-xl font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-lg flex-shrink-0"
      >
        Submit Quiz
      </button>
    </div>
  );
};

export default QuizSidebar;

