import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import type { SidebarTab } from './components/Sidebar';
import HeroSection from './components/HeroSection';
import QuizFormCard from './components/QuizFormCard';
import FeaturesSection from './components/FeaturesSection';
import Footer from './components/Footer';
import QuizAttemptScreen from './components/quiz/QuizAttemptScreen';
import LoginCard from './components/auth/LoginCard';
import SignupCard from './components/auth/SignupCard';
import ForgotPasswordCard from './components/auth/ForgotPasswordCard';
import ResetPasswordCard from './components/auth/ResetPasswordCard';
import UserDashboard from './components/dashboard/UserDashboard';
import QuizHistory from './components/dashboard/QuizHistory';
import { AlertCircle } from 'lucide-react';
import ReportSection from './components/dashboard/ReportSection';
import StudyHub from './components/dashboard/StudyHub';
import SettingsPage from './components/dashboard/SettingsPage';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { pageVariants } from './utils/animations';
import type { Question } from './data/mockQuiz';

// Page Transition Wrapper
const PageTransition = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      variants={pageVariants as unknown as Variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full flex flex-col flex-1"
    >
      {children}
    </motion.div>
  );
};

// Route Protection Components
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

interface QuizData {
  _id: string;
  subject: string;
  timer?: number;
  questions: Question[];
}

function AppContent() {
  const { user, loading, updateUserStats } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Auto-collapse sidebar on tablet screens (< 1024px) and open on desktop (>= 1024px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-redirect to dashboard if user is authenticated and lands on '/'
  useEffect(() => {
    if (!loading && user && location.pathname === '/') {
      navigate('/dashboard', { replace: true });
    }
  }, [loading, user, location.pathname, navigate]);

  // Determine active sidebar tab based on path
  let activeTab: SidebarTab = 'generate';
  if (location.pathname === '/dashboard') {
    activeTab = 'dashboard';
  } else if (location.pathname === '/generate') {
    activeTab = 'generate';
  } else if (location.pathname === '/study') {
    activeTab = 'study';
  } else if (location.pathname === '/history') {
    activeTab = 'history';
  } else if (location.pathname === '/report') {
    activeTab = 'report';
  } else if (location.pathname === '/settings') {
    activeTab = 'settings';
  }

  const handleStartQuiz = (data: Record<string, unknown>) => {
    setQuizData(data as unknown as QuizData);
    navigate('/quiz');
  };

  const handleSidebarTabChange = (tab: SidebarTab) => {
    if (tab === 'generate') {
      navigate('/generate');
    } else if (tab === 'dashboard') {
      navigate('/dashboard');
    } else if (tab === 'study') {
      navigate('/study');
    } else if (tab === 'history') {
      navigate('/history');
    } else if (tab === 'report') {
      navigate('/report');
    } else if (tab === 'settings') {
      navigate('/settings');
    }
  };

  const handleNavbarNavigation = (targetView: 'home' | 'dashboard' | 'history' | 'login' | 'signup') => {
    if (targetView === 'home') {
      navigate('/');
    } else if (targetView === 'dashboard') {
      navigate('/dashboard');
    } else if (targetView === 'history') {
      navigate('/history');
    } else {
      navigate(`/${targetView}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] text-zinc-900 dark:text-zinc-200 selection:bg-purple-500/30 font-sans transition-colors duration-300 flex flex-col">
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        activeTab={activeTab}
        onChangeTab={handleSidebarTabChange}
      />
      
      <div className={`transition-all duration-300 flex-1 flex flex-col min-w-0 w-full ${
        isSidebarOpen 
          ? 'md:ml-[260px] md:w-[calc(100%-260px)]' 
          : 'md:ml-[80px] md:w-[calc(100%-80px)]'
      }`}>
        <Navbar 
          onNavigate={handleNavbarNavigation} 
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
        />

        {/* Temporary banner alert for Guest users generating quizzes */}
        {!user && location.pathname === '/' && (
          <div className="bg-yellow-500/10 border-b border-yellow-500/20 text-yellow-600 dark:text-yellow-400 py-2.5 px-4 text-xs font-semibold text-center flex items-center justify-center gap-2">
            <AlertCircle size={14} />
            Guest Mode: Sign in or create an account to save quiz progress, track streaks, and view detailed metrics.
          </div>
        )}
        
        <div className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              {/* Landing Page */}
              <Route path="/" element={
                <PageTransition>
                  <main className="flex flex-col items-center w-full min-h-[calc(100vh-64px)]">
                    <HeroSection onGenerateClick={() => navigate('/generate')} />
                    <FeaturesSection />
                  </main>
                </PageTransition>
              } />

              {/* Dedicated Generate Quiz Page */}
              <Route path="/generate" element={
                <PageTransition>
                  <main className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12">
                    <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl">
                      <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6">Create customized AI Quiz</h2>
                      <QuizFormCard onStartQuiz={handleStartQuiz} />
                    </div>
                  </main>
                </PageTransition>
              } />

              {/* Dashboard */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-64px)]">
                      <UserDashboard 
                        onNavigateToGenerate={() => navigate('/generate')}
                        onNavigateToHistory={() => navigate('/history')}
                      />
                    </main>
                  </PageTransition>
                </ProtectedRoute>
              } />

              {/* History */}
              <Route path="/history" element={
                <ProtectedRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-64px)]">
                      <QuizHistory />
                    </main>
                  </PageTransition>
                </ProtectedRoute>
              } />

              {/* Study Hub */}
              <Route path="/study" element={
                <ProtectedRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-64px)]">
                      <StudyHub onStartQuiz={handleStartQuiz} />
                    </main>
                  </PageTransition>
                </ProtectedRoute>
              } />

              {/* Report */}
              <Route path="/report" element={
                <ProtectedRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-64px)]">
                      <ReportSection />
                    </main>
                  </PageTransition>
                </ProtectedRoute>
              } />

              {/* Settings */}
              <Route path="/settings" element={
                <ProtectedRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-64px)]">
                      <SettingsPage />
                    </main>
                  </PageTransition>
                </ProtectedRoute>
              } />

              {/* Active Quiz Attempt */}
              <Route path="/quiz" element={
                quizData ? (
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-64px)]">
                      <QuizAttemptScreen 
                        quizData={quizData} 
                        onComplete={() => {
                          if (user) {
                            updateUserStats(quizData.questions?.length || 0);
                            navigate('/report');
                          } else {
                            navigate('/');
                          }
                          setQuizData(null);
                        }} 
                      />
                    </main>
                  </PageTransition>
                ) : (
                  <Navigate to="/" replace />
                )
              } />

              {/* Login */}
              <Route path="/login" element={
                <PublicRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
                      <LoginCard 
                        onToggleForm={() => navigate('/signup')} 
                        onSuccess={() => navigate('/dashboard')}
                        onForgotPassword={() => navigate('/forgot-password')}
                      />
                    </main>
                  </PageTransition>
                </PublicRoute>
              } />

              {/* Signup */}
              <Route path="/signup" element={
                <PublicRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
                      <SignupCard 
                        onToggleForm={() => navigate('/login')} 
                        onSuccess={() => navigate('/dashboard')}
                      />
                    </main>
                  </PageTransition>
                </PublicRoute>
              } />

              {/* Forgot Password */}
              <Route path="/forgot-password" element={
                <PublicRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
                      <ForgotPasswordCard 
                        onBackToLogin={() => navigate('/login')} 
                      />
                    </main>
                  </PageTransition>
                </PublicRoute>
              } />

              {/* Reset Password */}
              <Route path="/reset-password/:token" element={
                <PublicRoute>
                  <PageTransition>
                    <main className="w-full min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
                      <ResetPasswordCard />
                    </main>
                  </PageTransition>
                </PublicRoute>
              } />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </div>

        <Footer />
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
