import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { changePassword } from '../../api';
import SettingsSection from '../ui/SettingsSection';
import Modal from '../ui/Modal';
import {
  User, Palette, Sliders, Sparkles, Database, Info,
  Moon, Sun, Monitor, Download, Trash2, CheckCircle2,
  AlertTriangle, Lock, Loader2
} from 'lucide-react';

const SettingsPage = () => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  interface QuizPreference {
    questions: number;
    difficulty: string;
    timer: number;
  }

  const [quizPrefs, setQuizPrefs] = useState<QuizPreference>(() => {
    const savedQuiz = localStorage.getItem('quizPreferences');
    return savedQuiz ? JSON.parse(savedQuiz) : {
      questions: 5,
      difficulty: 'moderate',
      timer: 2
    };
  });

  const [aiFeedback, setAiFeedback] = useState(() => localStorage.getItem('aiFeedback') || 'standard');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  // Password change state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);



  const handleSaveQuizPrefs = () => {
    setIsSaving(true);
    localStorage.setItem('quizPreferences', JSON.stringify(quizPrefs));
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess('quiz');
      setTimeout(() => setSaveSuccess(''), 3000);
    }, 500);
  };

  const handleSaveAiPrefs = (style: string) => {
    setAiFeedback(style);
    localStorage.setItem('aiFeedback', style);
    setSaveSuccess('ai');
    setTimeout(() => setSaveSuccess(''), 3000);
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ note: "Mock export data" }));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "quizmind_history.json");
    dlAnchorElem.click();
  };

  const handleChangePassword = async () => {
    setPwdError('');
    setPwdSuccess(false);

    if (!currentPwd || !newPwd) {
      setPwdError('Both fields are required.');
      return;
    }
    if (newPwd.length < 8) {
      setPwdError('New password must be at least 8 characters.');
      return;
    }

    setPwdLoading(true);
    try {
      await changePassword(currentPwd, newPwd);
      setPwdSuccess(true);
      setCurrentPwd('');
      setNewPwd('');
      setTimeout(() => setPwdSuccess(false), 4000);
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } } };
      const msg = errorObj.response?.data?.message || 'Failed to update password. Please try again.';
      setPwdError(msg);
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
          Settings
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">
          Manage your account, appearance, and quiz preferences.
        </p>
      </div>

      {/* Account Section */}
      <SettingsSection
        title="Account"
        description="Your personal information and security."
        icon={<User size={24} />}
      >
        <div className="flex items-center gap-4 p-4 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/5 rounded-2xl mb-6">
          <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold uppercase">
            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>
          <div>
            <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{user?.name || 'User'}</h4>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{user?.email}</p>
          </div>
        </div>

        <div className="border-t border-zinc-100 dark:border-white/5 pt-6">
          <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
            <Lock size={16} className="text-purple-500" /> Change Password
          </h4>
          <div className="space-y-4 max-w-md">
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => { setCurrentPwd(e.target.value); setPwdError(''); setPwdSuccess(false); }}
              placeholder="Current Password"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111] text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 transition-colors"
            />
            <input
              type="password"
              value={newPwd}
              onChange={(e) => { setNewPwd(e.target.value); setPwdError(''); setPwdSuccess(false); }}
              placeholder="New Password (min 8 characters)"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111] text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 transition-colors"
            />

            {/* Error Message */}
            {pwdError && (
              <div className="flex items-center gap-2 text-red-500 text-sm font-medium p-3 bg-red-50 dark:bg-red-500/10 rounded-xl border border-red-200 dark:border-red-500/20">
                <AlertTriangle size={16} />
                {pwdError}
              </div>
            )}

            {/* Success Message */}
            {pwdSuccess && (
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium p-3 bg-green-50 dark:bg-green-500/10 rounded-xl border border-green-200 dark:border-green-500/20">
                <CheckCircle2 size={16} />
                Password updated successfully!
              </div>
            )}

            <button
              onClick={handleChangePassword}
              disabled={pwdLoading}
              className="flex items-center gap-2 px-6 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pwdLoading ? <><Loader2 size={16} className="animate-spin" /> Updating...</> : 'Update Password'}
            </button>
          </div>
        </div>
      </SettingsSection>

      {/* Appearance Section */}
      <SettingsSection
        title="Appearance"
        description="Customize the interface theme."
        icon={<Palette size={24} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => setTheme('light')}
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${theme === 'light' ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400' : 'border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-purple-300'}`}
          >
            <Sun size={28} />
            <span className="font-bold">Light</span>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${theme === 'dark' ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400' : 'border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-purple-300'}`}
          >
            <Moon size={28} />
            <span className="font-bold">Dark</span>
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${theme === 'system' ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400' : 'border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-purple-300'}`}
          >
            <Monitor size={28} />
            <span className="font-bold">System</span>
          </button>
        </div>
      </SettingsSection>

      {/* Quiz Preferences */}
      <SettingsSection
        title="Quiz Preferences"
        description="Set your default settings for new quizzes."
        icon={<Sliders size={24} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">Default Questions</label>
            <select
              value={quizPrefs.questions}
              onChange={(e) => setQuizPrefs(p => ({ ...p, questions: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111] text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300 mb-2">Default Difficulty</label>
            <select
              value={quizPrefs.difficulty}
              onChange={(e) => setQuizPrefs(p => ({ ...p, difficulty: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#111] text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500"
            >
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleSaveQuizPrefs}
            disabled={isSaving}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </button>
          {saveSuccess === 'quiz' && (
            <span className="text-green-500 flex items-center gap-1 text-sm font-bold animate-in fade-in">
              <CheckCircle2 size={16} /> Saved!
            </span>
          )}
        </div>
      </SettingsSection>

      {/* AI Preferences */}
      <SettingsSection
        title="AI Feedback Style"
        description="Choose how Gemini provides post-quiz explanations."
        icon={<Sparkles size={24} />}
      >
        <div className="space-y-3">
          {[
            { id: 'brief', label: 'Brief & Direct', desc: 'Short, one-sentence explanations.' },
            { id: 'standard', label: 'Standard', desc: 'Balanced explanations with key context.' },
            { id: 'detailed', label: 'Detailed & Analytical', desc: 'In-depth analysis for comprehensive learning.' }
          ].map(style => (
            <button
              key={style.id}
              onClick={() => handleSaveAiPrefs(style.id)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between ${aiFeedback === style.id ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10' : 'border-zinc-200 dark:border-white/10 hover:border-purple-300'}`}
            >
              <div>
                <h4 className={`font-bold ${aiFeedback === style.id ? 'text-purple-700 dark:text-purple-400' : 'text-zinc-900 dark:text-white'}`}>{style.label}</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{style.desc}</p>
              </div>
              {aiFeedback === style.id && <CheckCircle2 className="text-purple-500" size={20} />}
            </button>
          ))}
        </div>
        {saveSuccess === 'ai' && (
          <p className="text-green-500 text-sm font-bold flex items-center gap-1 mt-3 animate-in fade-in">
            <CheckCircle2 size={16} /> Updated AI style!
          </p>
        )}
      </SettingsSection>

      {/* Data & Privacy */}
      <SettingsSection
        title="Data & Privacy"
        description="Manage your account data and privacy."
        icon={<Database size={24} />}
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-xl border border-zinc-200 dark:border-white/10">
            <div>
              <h4 className="font-bold text-zinc-900 dark:text-white">Export Quiz History</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Download a JSON copy of all your completed quizzes.</p>
            </div>
            <button onClick={handleExportData} className="mt-3 sm:mt-0 px-4 py-2 bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white rounded-lg hover:border-purple-500 transition-colors text-sm font-bold flex items-center justify-center gap-2">
              <Download size={16} /> Export
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-red-50 dark:bg-red-500/5 rounded-xl border border-red-200 dark:border-red-500/10">
            <div>
              <h4 className="font-bold text-red-600 dark:text-red-400">Account deletion</h4>
              <p className="text-xs text-red-500 dark:text-red-300 mt-1">Permanently delete your account and all data.</p>
            </div>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="mt-3 sm:mt-0 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-bold flex items-center justify-center gap-2"
            >
              <Trash2 size={16} /> Delete Account
            </button>
          </div>
        </div>
      </SettingsSection>

      {/* About */}
      <SettingsSection
        title="About"
        icon={<Info size={24} />}
      >
        <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-4">
          <p className="flex items-center justify-between border-b border-zinc-100 dark:border-white/5 pb-2">
            <strong>Version</strong> <span>v1.0.0-beta</span>
          </p>
          <p className="flex items-center justify-between border-b border-zinc-100 dark:border-white/5 pb-2">
            <strong>Powered by</strong> <span>Google Gemini & React</span>
          </p>
          <div className="pt-2 flex gap-4">
            <span className="text-purple-600 dark:text-purple-400 font-medium">See footer for Privacy Policy and Terms of Service.</span>
          </div>
        </div>
      </SettingsSection>

      {/* Delete Account Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Account"
      >
        <div className="space-y-4">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle size={24} />
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Are you absolutely sure?</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            This action cannot be undone. This will permanently delete your account, wipe all your study materials, quiz history, and remove your data from our servers.
          </p>

          <div className="pt-6 flex justify-end gap-3 border-t border-zinc-100 dark:border-white/5">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                alert('Account deletion is not fully implemented in this demo.');
                setIsDeleteModalOpen(false);
              }}
              className="px-4 py-2 font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
            >
              Yes, Delete My Account
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default SettingsPage;
