import React from 'react';
import { motion } from 'framer-motion';
import type { Question } from '../../data/mockQuiz';
import { CheckCircle2, Circle } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  index: number;
  selectedOptionId?: string;
  onSelectOption: (optionId: string) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, index, selectedOptionId, onSelectOption }) => {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl w-full max-w-4xl mx-auto"
    >
      <div className="mb-6">
        <span className="text-sm font-semibold text-purple-600 dark:text-purple-400 mb-2 block uppercase tracking-wider">
          Question {index + 1}
        </span>
        <h2 className="text-xl md:text-2xl font-bold text-zinc-900 dark:text-white leading-relaxed">
          {question.text}
        </h2>
      </div>

      <div className="space-y-3">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          
          return (
            <button
              key={option.id}
              onClick={() => onSelectOption(option.id)}
              className={`w-full flex items-center p-4 rounded-2xl border transition-all duration-200 text-left ${
                isSelected
                  ? 'bg-purple-50 border-purple-500 shadow-[0_0_0_1px_rgba(168,85,247,1)] dark:bg-purple-500/10 dark:border-purple-500/50'
                  : 'bg-zinc-50 border-zinc-200 hover:border-purple-300 dark:bg-white/5 dark:border-white/5 dark:hover:border-white/20'
              }`}
            >
              <div className={`flex-shrink-0 mr-4 ${isSelected ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-400'}`}>
                {isSelected ? <CheckCircle2 size={24} /> : <Circle size={24} />}
              </div>
              <span className={`text-base md:text-lg font-medium ${isSelected ? 'text-purple-900 dark:text-purple-100' : 'text-zinc-700 dark:text-zinc-300'}`}>
                {option.text}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};

export default QuestionCard;
