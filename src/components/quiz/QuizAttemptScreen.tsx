import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Question } from '../../data/mockQuiz';
import QuestionCard from './QuestionCard';
import QuizSidebar from './QuizSidebar';
import Timer from './Timer';
import ResultDashboard from './ResultDashboard';
import { ArrowLeft, ArrowRight, BookmarkPlus, Loader2 } from 'lucide-react';
import { submitQuiz } from '../../api';
import type { QuizSubmitResult } from '../../api';

interface QuizAttemptScreenProps {
  quizData: {
    _id: string;
    subject: string;
    timer?: number;
    questions: Question[];
  } | null;
  onComplete: () => void;
}

const QuizAttemptScreen: React.FC<QuizAttemptScreenProps> = ({ quizData, onComplete }) => {
  const [view, setView] = useState<'quiz' | 'loading' | 'result'>('quiz');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [timeSpent, setTimeSpent] = useState(0);
  const [resultData, setResultData] = useState<QuizSubmitResult | null>(null);

  const questions: Question[] = quizData?.questions || [];

  useEffect(() => {
    if (view !== 'quiz') return;
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [view]);

  if (!questions.length) return null;

  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionId
    }));
  };

  const toggleMarkForReview = () => {
    setMarkedForReview(prev => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id]
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setView('loading');
    
    try {
      const response = await submitQuiz({
        quizId: quizData?._id || '',
        answers,
        timeSpentSeconds: timeSpent
      });

      if (response.success) {
        setResultData(response.data);
        setView('result');
      } else {
        alert('Failed to submit quiz.');
        onComplete();
      }
    } catch (error) {
      console.error(error);
      alert('Error submitting quiz.');
      onComplete();
    }
  };

  if (view === 'loading') {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-6">
        <Loader2 className="animate-spin text-purple-500" size={48} />
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Analyzing your performance...</h2>
        <p className="text-zinc-500 dark:text-zinc-400">Calculating score, accuracy, and generating feedback.</p>
      </div>
    );
  }

  if (view === 'result' && resultData) {
    return (
      <ResultDashboard 
        questions={questions}
        timeSpentSeconds={timeSpent}
        resultData={resultData}
        onHome={onComplete}
      />
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col lg:flex-row gap-8 items-start">
      <div className="flex-1 w-full flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{quizData?.subject} Quiz</h1>
          <Timer initialMinutes={quizData?.timer || 10} onTimeUp={handleSubmit} />
        </div>

        <div className="relative min-h-[400px]">
          <AnimatePresence mode="wait">
            <QuestionCard 
              key={currentQuestion.id}
              question={currentQuestion}
              index={currentIndex}
              selectedOptionId={answers[currentQuestion.id]}
              onSelectOption={handleSelectOption}
            />
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-8 w-full max-w-4xl mx-auto">
          <button 
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft size={16} className="sm:w-[18px] sm:h-[18px]" /> <span className="hidden sm:inline">Previous</span><span className="sm:hidden">Prev</span>
          </button>

          <button 
            onClick={toggleMarkForReview}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-semibold transition-colors border ${
              markedForReview[currentQuestion.id]
                ? 'bg-yellow-50 border-yellow-400 text-yellow-700 dark:bg-yellow-500/10 dark:border-yellow-500/30 dark:text-yellow-400'
                : 'bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/10'
            }`}
          >
            <BookmarkPlus size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span className="hidden sm:inline">{markedForReview[currentQuestion.id] ? 'Marked' : 'Mark Review'}</span>
            <span className="sm:hidden">{markedForReview[currentQuestion.id] ? 'Marked' : 'Review'}</span>
          </button>

          {currentIndex === questions.length - 1 ? (
            <button 
              onClick={handleSubmit}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-semibold bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white transition-all shadow-lg"
            >
              Finish <ArrowRight size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          ) : (
            <button 
              onClick={handleNext}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-semibold bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-md"
            >
              Next <ArrowRight size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          )}
        </div>
      </div>

      <QuizSidebar 
        questions={questions}
        currentQuestionIndex={currentIndex}
        answers={answers}
        markedForReview={markedForReview}
        onNavigate={setCurrentIndex}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default QuizAttemptScreen;
