import React from 'react';
import { useNavigate } from 'react-router-dom';
import ReportPreviewSection from '../ReportPreviewSection';

const ReportSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-black text-zinc-900 dark:text-white tracking-tight">
          Performance Report
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          Analyze your overall strengths, topic mastery, and detailed metrics.
        </p>
      </div>
      
      <div className="w-full">
        <ReportPreviewSection onNavigateToGenerate={() => navigate('/generate')} />
      </div>
    </div>
  );
};

export default ReportSection;
