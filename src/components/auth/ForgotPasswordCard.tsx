import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Loader2, ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import { forgotPassword } from '../../api';

interface ForgotPasswordCardProps {
  onBackToLogin: () => void;
}

const ForgotPasswordCard: React.FC<ForgotPasswordCardProps> = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await forgotPassword(email);
      setSuccess(response.message);
      setEmail('');
    } catch (err: unknown) {
      setError((err as any)?.response?.data?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-md bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600" />
      
      <button 
        onClick={onBackToLogin}
        className="absolute top-6 left-6 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-500 transition-colors"
      >
        <ArrowLeft size={20} />
      </button>

      <div className="flex flex-col items-center mb-8 mt-4">
        <div className="bg-purple-100 dark:bg-purple-900/30 p-4 rounded-full mb-4">
          <Mail size={32} className="text-purple-600 dark:text-purple-400" />
        </div>
        <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">Reset Password</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 text-center max-w-xs">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-sm font-medium rounded-xl flex items-center gap-2"
        >
          <AlertTriangle size={18} className="shrink-0" />
          <p>{error}</p>
        </motion.div>
      )}

      {success && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-6 p-4 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 text-green-700 dark:text-green-400 text-sm font-medium rounded-xl flex items-center gap-2"
        >
          <CheckCircle2 size={18} className="shrink-0" />
          <p>{success}</p>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500">
              <Mail size={18} />
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-12 pr-4 py-3 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm font-medium"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !!success}
          className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-purple-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} /> Sending Link...
            </>
          ) : (
            'Send Reset Link'
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default ForgotPasswordCard;
