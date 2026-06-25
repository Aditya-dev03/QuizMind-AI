import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, BookOpen, Sparkles, Trash2, Loader2, Brain, CheckCircle2, 
  Terminal, ChevronRight, ChevronLeft, FileText, AlertCircle, Play
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { StudyMaterialMetadata, StudyMaterialDetail } from '../../api';
import { 
  uploadStudyMaterial, getStudyMaterials, getStudyMaterialDetail, 
  generateQuizFromMaterial, deleteStudyMaterial
} from '../../api';

interface StudyHubProps {
  onStartQuiz: (quizData: Record<string, unknown>) => void;
}

type WorkspaceTab = 'summary' | 'flashcards' | 'insights' | 'quiz';

const StudyHub: React.FC<StudyHubProps> = ({ onStartQuiz }) => {
  const [library, setLibrary] = useState<StudyMaterialMetadata[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterialDetail | null>(null);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<WorkspaceTab>('summary');
  
  // Loading and error states
  const [isLibraryLoading, setIsLibraryLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Drag & drop file states
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [manualSubject, setManualSubject] = useState('');

  // Processing steps animation states
  const [processingStep, setProcessingStep] = useState(0);
  const processingSteps = [
    'Verifying integrity of document payload...',
    'Extracting semantic plain text structures...',
    'Segmenting key educational modules...',
    'Detecting subject and defining concept models...',
    'Assembling intelligent smart summaries and key points...',
    'Synthesizing active recall concept flashcards...',
    'Formulating exam-readiness difficulty insights...',
    'Finalizing AI Study Hub assets...'
  ];

  // Flashcards state
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz configurator state
  const [quizConfig, setQuizConfig] = useState({
    numberOfQuestions: 5,
    difficulty: 'moderate',
    type: 'mcq' // mcq, true-false, short
  });

  const loadMaterialDetail = async (id: string) => {
    setIsDetailLoading(true);
    setApiError(null);
    setCurrentFlashcardIndex(0);
    setIsFlipped(false);
    try {
      const detail = await getStudyMaterialDetail(id);
      setSelectedMaterial(detail);
    } catch (err: unknown) {
      console.error(err);
      setApiError('Failed to load study material details.');
    } finally {
      setIsDetailLoading(false);
    }
  };

  const loadLibrary = async () => {
    setIsLibraryLoading(true);
    setApiError(null);
    try {
      const data = await getStudyMaterials();
      setLibrary(data);
      if (data.length > 0 && !selectedMaterial) {
        loadMaterialDetail(data[0]._id);
      }
    } catch (err: unknown) {
      console.error(err);
      setApiError('Failed to fetch your study materials.');
    } finally {
      setIsLibraryLoading(false);
    }
  };

  // Load study material list on mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadLibrary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Multer File upload logic
  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate size limit (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds the 10MB limit.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);
    setProcessingStep(0);
    setApiError(null);

    console.log('Selected file:', file.name);
    console.log('File size:', file.size, 'bytes');
    console.log('Upload request initiated for:', file.name);

    // Mock/Real animated upload state
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 400);

    // AI steps sequence loop
    const stepInterval = setInterval(() => {
      setProcessingStep(prev => {
        if (prev < processingSteps.length - 1) return prev + 1;
        return prev;
      });
    }, 1800);

    try {
      const detail = await uploadStudyMaterial(file, manualSubject);
      console.log('Upload response successful:', detail);
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      setUploadProgress(100);
      
      // Select the new upload
      setSelectedMaterial(detail);
      
      // Reload lists
      const list = await getStudyMaterials();
      setLibrary(list);
      setManualSubject('');
    } catch (err: unknown) {
      console.error('Upload response failed:', err);
      console.error(err);
      const errorObj = err as { response?: { data?: { message?: string } } };
      setApiError(errorObj.response?.data?.message || 'Error processing study document.');
    } finally {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const onFileSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  };

  // Generate quiz
  const handleQuizGenerate = async () => {
    if (!selectedMaterial) return;
    setIsGeneratingQuiz(true);
    setApiError(null);
    try {
      const res = await generateQuizFromMaterial(selectedMaterial._id, quizConfig) as {
        success: boolean;
        data: Record<string, unknown>;
      };
      if (res.success && res.data) {
        onStartQuiz(res.data);
      } else {
        throw new Error('Invalid quiz return structure');
      }
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { response?: { data?: { message?: string } } };
      setApiError(errorObj.response?.data?.message || 'Failed to generate quiz from this material.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  // Delete material
  const handleDeleteMaterial = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this study material?')) return;
    try {
      await deleteStudyMaterial(id);
      if (selectedMaterial?._id === id) {
        setSelectedMaterial(null);
      }
      setLibrary(prev => prev.filter(m => m._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete material.');
    }
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
            AI Study Hub <Brain className="text-purple-500 animate-pulse" size={28} />
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Convert PDFs, PPTs, DOCs, or notes into summaries, recall flashcards, and customized quizzes.
          </p>
        </div>
      </div>

      {apiError && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl flex items-center gap-3 text-sm">
          <AlertCircle size={18} />
          <span>{apiError}</span>
        </div>
      )}

      {/* Uploading terminal holographic console overlay */}
      {isUploading && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-xl bg-zinc-950 border border-purple-500/30 rounded-3xl p-6 shadow-[0_0_50px_rgba(168,85,247,0.15)] font-mono text-xs text-purple-400"
          >
            <div className="flex items-center justify-between border-b border-purple-950 pb-4 mb-6">
              <span className="flex items-center gap-2 text-sm font-bold tracking-wider uppercase text-purple-300">
                <Terminal size={16} /> Gemini Deep Analysis Console
              </span>
              <Loader2 className="animate-spin text-purple-500" size={16} />
            </div>

            <div className="space-y-2 mb-6 max-h-60 overflow-y-auto font-mono scrollbar-thin">
              {processingSteps.slice(0, processingStep + 1).map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-green-500">✔</span>
                  <span className="text-zinc-300">{step}</span>
                </div>
              ))}
              {processingStep < processingSteps.length && (
                <div className="flex items-center gap-2 text-purple-500 animate-pulse">
                  <span className="animate-spin">⟳</span>
                  <span>{processingSteps[processingStep]}</span>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-zinc-900 rounded-full h-2 relative overflow-hidden border border-purple-950">
              <div 
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-zinc-500 mt-2">
              <span>System: Parsing active</span>
              <span>Processing Assets... {uploadProgress}%</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Grid: Upload Sidebar + Hub Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Left: Drag Zone and File History List */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* File Upload Zone */}
          <div 
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-3xl p-6 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer relative overflow-hidden group
              ${isDragging 
                ? 'border-purple-500 bg-purple-500/5 shadow-inner' 
                : 'border-zinc-200 dark:border-white/10 hover:border-purple-500/40 bg-white dark:bg-[#111] dark:hover:bg-[#151515] hover:shadow-lg'}
            `}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,.docx,.pptx,.txt" 
              onChange={onFileSelectChange}
            />
            
            <div className="p-3 bg-purple-500/10 dark:bg-purple-500/5 text-purple-600 dark:text-purple-400 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
              <Upload size={24} />
            </div>
            
            <h3 className="text-sm font-bold text-zinc-950 dark:text-white mb-1">Upload Study Material</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">Drag & drop or click to browse</p>
            <span className="text-[10px] bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/5 px-2 py-1 rounded-full text-zinc-400 font-semibold tracking-wide">
              PDF, PPTX, DOCX, TXT up to 10MB
            </span>

            {/* Manual subject optionally input */}
            <div className="w-full mt-4" onClick={(e) => e.stopPropagation()}>
              <input 
                type="text"
                placeholder="Optional Subject (e.g. History)"
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-white/10 bg-transparent text-zinc-800 dark:text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>

          {/* Uploaded Files Library */}
          <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex flex-col min-h-[300px]">
            <h3 className="text-sm font-bold text-zinc-950 dark:text-white mb-4 flex items-center gap-2">
              <BookOpen size={16} className="text-purple-500" /> Document Library
            </h3>

            {isLibraryLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2">
                <Loader2 className="animate-spin text-purple-500" size={24} />
                <span className="text-xs text-zinc-400">Loading library...</span>
              </div>
            ) : library.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <FileText size={32} className="text-zinc-300 dark:text-zinc-700 mb-2" />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Your library is empty.</p>
                <p className="text-[10px] text-zinc-400 mt-1">Upload file above to start.</p>
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[400px] scrollbar-thin">
                {library.map((material) => {
                  const isSelected = selectedMaterial?._id === material._id;
                  return (
                    <div
                      key={material._id}
                      onClick={() => loadMaterialDetail(material._id)}
                      className={`group p-3 rounded-2xl border text-left cursor-pointer flex items-start justify-between gap-2 transition-all duration-200
                        ${isSelected 
                          ? 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400' 
                          : 'bg-zinc-50 dark:bg-white/5 border-zinc-100 dark:border-white/5 text-zinc-800 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-white/10'}
                      `}
                    >
                      <div className="flex gap-2 min-w-0">
                        <FileText size={16} className="mt-0.5 flex-shrink-0 text-zinc-400" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate pr-1 text-zinc-950 dark:text-white">
                            {material.fileName}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-[10px] text-zinc-400">
                            <span className="font-semibold uppercase text-purple-500">{material.subject}</span>
                            <span>•</span>
                            <span>{formatBytes(material.fileSize)}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => handleDeleteMaterial(material._id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 hover:text-red-500 transition-all text-zinc-400"
                        title="Delete material"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Workspace Workspace Right: AI Summaries, Flashcards, Custom Quiz */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {isDetailLoading ? (
            <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-16 shadow-xl flex flex-col items-center justify-center gap-4 min-h-[500px]">
              <Loader2 className="animate-spin text-purple-500" size={40} />
              <p className="text-zinc-500 dark:text-zinc-400 font-medium">Assembling AI Study Assets...</p>
            </div>
          ) : !selectedMaterial ? (
            <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-16 shadow-xl flex flex-col items-center justify-center text-center min-h-[500px]">
              <Brain size={48} className="text-purple-500/20 mb-4 animate-pulse" />
              <h2 className="text-2xl font-bold text-zinc-950 dark:text-white mb-2">Welcome to AI Workspace</h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-md">
                Upload notes or study guides from the left sidebar to unlock automated flashcards, summaries, key takeaways, and practice exams.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6 min-h-[500px]">
              
              {/* Material Detail Header Banner */}
              <div className="bg-gradient-to-r from-purple-600/10 to-blue-600/10 border border-purple-500/20 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 bg-purple-500/20 text-purple-700 dark:text-purple-300 rounded-full border border-purple-500/30">
                    Subject: {selectedMaterial.subject}
                  </span>
                  <h2 className="text-xl font-bold text-zinc-950 dark:text-white mt-3 truncate max-w-lg">
                    {selectedMaterial.fileName}
                  </h2>
                </div>

                <div className="flex gap-2">
                  {selectedMaterial.topics.slice(0, 2).map((topic, idx) => (
                    <span key={idx} className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/5 px-2.5 py-1 rounded-full">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* Workspace Navigation Tabs */}
              <div className="flex border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto scrollbar-thin whitespace-nowrap">
                {(['summary', 'flashcards', 'insights', 'quiz'] as WorkspaceTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveWorkspaceTab(tab)}
                    className={`py-3 px-6 text-sm font-bold relative transition-colors
                      ${activeWorkspaceTab === tab 
                        ? 'text-purple-600 dark:text-purple-400' 
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-white'}
                    `}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    {activeWorkspaceTab === tab && (
                      <motion.div 
                        layoutId="active-workspace-tab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Workspace Contents Rendering */}
              <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl flex-1 flex flex-col justify-start">
                
                {/* 1. Summary Tab View */}
                {activeWorkspaceTab === 'summary' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8 text-left"
                  >
                    {/* Key overview */}
                    <div>
                      <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-3">Material Overview</h3>
                      <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        {selectedMaterial.summary?.overview || "No overview available."}
                      </p>
                    </div>

                    {/* Key takeaways */}
                    <div>
                      <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-3">Key Takeaways</h3>
                      <ul className="space-y-3">
                        {selectedMaterial.summary?.keyPoints?.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-zinc-700 dark:text-zinc-300">
                            <span className="p-1 bg-green-500/10 text-green-500 rounded-lg mt-0.5 flex-shrink-0">
                              <CheckCircle2 size={13} />
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Expandable Definitions */}
                    {selectedMaterial.summary?.definitions && selectedMaterial.summary.definitions.length > 0 && (
                      <div>
                        <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-4">Expandable Concept Definitions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedMaterial.summary.definitions.map((def, idx) => (
                            <div key={idx} className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/5">
                              <h4 className="font-bold text-purple-600 dark:text-purple-400 text-sm">{def.term}</h4>
                              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">{def.definition}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* 2. Recall Flashcards View */}
                {activeWorkspaceTab === 'flashcards' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center flex-1 max-w-xl mx-auto w-full py-8"
                  >
                    {!selectedMaterial.flashcards || selectedMaterial.flashcards.length === 0 ? (
                      <div className="text-center text-zinc-500">No flashcards generated.</div>
                    ) : (
                      <>
                        {/* 3D Double-sided Card Flip Animation Wrapper */}
                        <div 
                          className="w-full h-72 cursor-pointer relative"
                          style={{ perspective: 1000 }}
                          onClick={() => setIsFlipped(!isFlipped)}
                        >
                          <motion.div
                            className="w-full h-full relative"
                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                            transition={{ duration: 0.6, ease: 'easeInOut' }}
                            style={{ transformStyle: 'preserve-3d' }}
                          >
                            {/* Question Front Side */}
                            <div 
                              className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-purple-600/10 border border-purple-500/20 rounded-3xl p-8 flex flex-col justify-between items-center text-center shadow-xl"
                              style={{ backfaceVisibility: 'hidden' }}
                            >
                              <span className="text-[10px] font-bold text-purple-500 bg-purple-500/10 px-3 py-1 rounded-full uppercase tracking-wider">
                                Question tag: {selectedMaterial.flashcards[currentFlashcardIndex].tag}
                              </span>
                              
                              <p className="text-xl font-bold text-zinc-950 dark:text-white leading-relaxed">
                                {selectedMaterial.flashcards[currentFlashcardIndex].question}
                              </p>

                              <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider animate-pulse">
                                Click to Flip Answer
                              </span>
                            </div>

                            {/* Answer Back Side */}
                            <div 
                              className="absolute inset-0 bg-zinc-950 border border-blue-500/30 rounded-3xl p-8 flex flex-col justify-between items-center text-center shadow-xl"
                              style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
                            >
                              <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full uppercase tracking-wider">
                                Tag: {selectedMaterial.flashcards[currentFlashcardIndex].tag}
                              </span>
                              
                              <p className="text-lg font-medium text-zinc-200 leading-relaxed">
                                {selectedMaterial.flashcards[currentFlashcardIndex].answer}
                              </p>

                              <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider animate-pulse">
                                Click to Flip Question
                              </span>
                            </div>

                          </motion.div>
                        </div>

                        {/* Navigation controls */}
                        <div className="flex items-center justify-between mt-8 w-full">
                          <button
                            onClick={() => {
                              setIsFlipped(false);
                              setCurrentFlashcardIndex(prev => Math.max(0, prev - 1));
                            }}
                            disabled={currentFlashcardIndex === 0}
                            className="p-3 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/5 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            <ChevronLeft size={20} />
                          </button>

                          <span className="text-xs font-bold text-zinc-500">
                            {currentFlashcardIndex + 1} / {selectedMaterial.flashcards.length}
                          </span>

                          <button
                            onClick={() => {
                              setIsFlipped(false);
                              setCurrentFlashcardIndex(prev => Math.min(selectedMaterial.flashcards.length - 1, prev + 1));
                            }}
                            disabled={currentFlashcardIndex === selectedMaterial.flashcards.length - 1}
                            className="p-3 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/5 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            <ChevronRight size={20} />
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}

                {/* 3. Exam Insights View */}
                {activeWorkspaceTab === 'insights' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8 text-left"
                  >
                    {/* Exam importance */}
                    <div className="p-5 bg-purple-500/5 border border-purple-500/20 rounded-2xl flex gap-4">
                      <div className="p-3 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-xl flex-shrink-0 h-fit">
                        <Brain size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-zinc-950 dark:text-white text-sm mb-1">Estimated Exam Importance</h4>
                        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {selectedMaterial.insights?.examImportance || "No exam relevance analyzed."}
                        </p>
                      </div>
                    </div>

                    {/* Repeated keywords */}
                    <div>
                      <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-3">Core Repeated Keywords</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedMaterial.insights?.repeatedKeywords?.map((kw, idx) => (
                          <span key={idx} className="px-3 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold border border-blue-500/20">
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Concept Difficulty Map */}
                    <div>
                      <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-4">Core Concepts Extraction</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedMaterial.concepts?.map((c, idx) => (
                          <div key={idx} className="p-4 bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/5 rounded-2xl flex items-center justify-between gap-3">
                            <div>
                              <h4 className="font-bold text-sm text-zinc-900 dark:text-white">{c.name}</h4>
                              <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wide">Importance: {c.importance}</p>
                            </div>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase
                              ${c.difficulty === 'Hard' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                                c.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
                                'bg-green-500/10 text-green-500 border border-green-500/20'}
                            `}>
                              {c.difficulty}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Difficulty analysis */}
                    <div>
                      <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-2">Mastery Difficulty Analysis</h3>
                      <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-sm">
                        {selectedMaterial.insights?.conceptDifficultyAnalysis || "No difficulty parameters recorded."}
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* 4. Quiz Generator Tab View */}
                {activeWorkspaceTab === 'quiz' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center text-center max-w-xl mx-auto w-full py-6"
                  >
                    <div className="p-3 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl mb-4">
                      <Sparkles size={28} className="animate-spin" style={{ animationDuration: '3s' }} />
                    </div>
                    
                    <h3 className="text-xl font-bold text-zinc-950 dark:text-white mb-2">Interactive AI Exam Generator</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-8 max-w-sm leading-relaxed">
                      Gemini will formulate custom multiple-choice, true/false, or concept short-answer checks strictly bound to your uploaded document files.
                    </p>

                    {/* Form Controls */}
                    <div className="w-full space-y-4 mb-8 text-left bg-zinc-50 dark:bg-white/5 p-6 rounded-3xl border border-zinc-100 dark:border-white/5">
                      
                      {/* Number of Questions */}
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Number of Questions</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[5, 10, 15, 20].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setQuizConfig(prev => ({ ...prev, numberOfQuestions: num }))}
                              className={`flex-1 py-2 text-sm font-bold rounded-xl border transition-all
                                ${quizConfig.numberOfQuestions === num 
                                  ? 'bg-purple-600 border-purple-600 text-white shadow-md' 
                                  : 'bg-white dark:bg-[#111] border-zinc-200 dark:border-white/5 text-zinc-700 dark:text-zinc-300 hover:border-purple-500/30'}
                              `}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Difficulty Level */}
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Difficulty Level</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {['easy', 'moderate', 'hard'].map((level) => (
                            <button
                              key={level}
                              type="button"
                              onClick={() => setQuizConfig(prev => ({ ...prev, difficulty: level }))}
                              className={`flex-1 py-2 text-sm font-bold rounded-xl border transition-all uppercase tracking-wide
                                ${quizConfig.difficulty === level 
                                  ? 'bg-purple-600 border-purple-600 text-white shadow-md' 
                                  : 'bg-white dark:bg-[#111] border-zinc-200 dark:border-white/5 text-zinc-700 dark:text-zinc-300 hover:border-purple-500/30'}
                              `}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Question Format */}
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Question Format</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            { id: 'mcq', label: 'Multiple Choice' },
                            { id: 'true-false', label: 'True / False' },
                            { id: 'short', label: 'Short Checks' }
                          ].map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setQuizConfig(prev => ({ ...prev, type: item.id }))}
                              className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all
                                ${quizConfig.type === item.id 
                                  ? 'bg-purple-600 border-purple-600 text-white shadow-md' 
                                  : 'bg-white dark:bg-[#111] border-zinc-200 dark:border-white/5 text-zinc-700 dark:text-zinc-300 hover:border-purple-500/30'}
                              `}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>

                    <button
                      onClick={handleQuizGenerate}
                      disabled={isGeneratingQuiz}
                      className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-full transition-all shadow-lg hover:shadow-purple-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isGeneratingQuiz ? (
                        <>
                          <Loader2 className="animate-spin" size={20} />
                          Formulating Questions from Content...
                        </>
                      ) : (
                        <>
                          <Play size={18} fill="white" />
                          Launch Practice Exam
                        </>
                      )}
                    </button>
                  </motion.div>
                )}

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default StudyHub;
