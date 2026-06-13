import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught React Error:', error, errorInfo);
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] text-zinc-900 dark:text-zinc-200 flex items-center justify-center p-6 font-sans">
          <div className="w-full max-w-lg bg-white dark:bg-[#111] border border-red-500/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500" />
            
            <div className="bg-red-500/10 text-red-600 dark:text-red-400 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} />
            </div>

            <h1 className="text-2xl font-black mb-2 tracking-tight">Something went wrong</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6 leading-relaxed">
              An unexpected error occurred in the application. Please try restarting or resetting the app.
            </p>

            {this.state.error && (
              <div className="bg-red-500/5 dark:bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs p-4 rounded-xl text-left font-mono mb-6 overflow-x-auto max-h-40 scrollbar-thin">
                <span className="font-bold">Error:</span> {this.state.error.toString()}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="flex items-center justify-center gap-2 px-6 py-3.5 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold rounded-xl transition-all shadow-lg hover:shadow-zinc-500/10 active:scale-95 text-sm w-full"
            >
              <RefreshCw size={16} /> Reset Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
