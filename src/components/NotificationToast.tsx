import { Bell, X, CheckCircle } from 'lucide-react';
import { Activity, User, Theme } from '../App';

interface NotificationToastProps {
  activity: Activity;
  user: User;
  onDismiss: () => void;
  onMarkDone: () => void;
  theme: Theme;
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6', light: '#dbeafe' },
  green: { primary: '#10b981', secondary: '#059669', light: '#d1fae5' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444', light: '#fef3c7' }
};

export function NotificationToast({ activity, user, onDismiss, onMarkDone, theme }: NotificationToastProps) {
  const currentTheme = THEME_COLORS[theme];

  return (
    <div className="fixed bottom-24 left-4 right-4 z-50 max-w-md mx-auto animate-slide-up">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4">
        <div className="flex items-start gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: currentTheme.light }}
          >
            <Bell size={20} style={{ color: currentTheme.primary }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900">Påminnelse</p>
            <p className="text-sm text-slate-700">
              {activity.title} för {user.fullName}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Klockan {activity.time}
            </p>
          </div>
          <button
            onClick={onDismiss}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
          >
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        <button
          onClick={onMarkDone}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-white transition-all active:scale-95"
          style={{ backgroundColor: currentTheme.primary }}
        >
          <CheckCircle size={18} />
          Markera som klart
        </button>
      </div>
    </div>
  );
}
