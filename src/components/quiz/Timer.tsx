import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface TimerProps {
  initialMinutes: number;
  onTimeUp: () => void;
}

const Timer: React.FC<TimerProps> = ({ initialMinutes, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isWarning = timeLeft <= 300; // less than 5 minutes

  return (
    <motion.div 
      animate={isWarning ? { scale: [1, 1.05, 1] } : {}}
      transition={isWarning ? { repeat: Infinity, duration: 1 } : {}}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold font-mono text-lg border shadow-sm ${
        isWarning 
          ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' 
          : 'bg-white text-zinc-900 border-zinc-200 dark:bg-[#111] dark:text-white dark:border-white/10'
      }`}
    >
      <Clock size={18} className={isWarning ? "animate-pulse" : ""} />
      {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
    </motion.div>
  );
};

export default Timer;
