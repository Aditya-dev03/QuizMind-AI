import React from 'react';

interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({ title, description, icon, children }) => {
  return (
    <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-sm mb-6">
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6 pb-4 border-b border-zinc-100 dark:border-white/5">
        {icon && (
          <div className="w-12 h-12 bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{title}</h3>
          {description && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>
          )}
        </div>
      </div>
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};

export default SettingsSection;
