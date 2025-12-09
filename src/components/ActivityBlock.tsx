import { useState } from 'react';
import { CheckCircle, XCircle, ChevronRight, X, Bell } from 'lucide-react';
import { Activity, User, Theme } from '../App';

interface ActivityBlockProps {
  activity: Activity;
  user: User;
  status: 'done' | 'not-done' | null;
  onStatusUpdate: (status: 'done' | 'not-done') => void;
  theme: Theme;
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6' },
  green: { primary: '#10b981', secondary: '#059669' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444' }
};

export function ActivityBlock({ activity, user, status, onStatusUpdate, theme }: ActivityBlockProps) {
  const [showInstructions, setShowInstructions] = useState(false);
  const currentTheme = THEME_COLORS[theme];

  const getStatusColor = () => {
    if (status === 'done') return '#10b981';
    if (status === 'not-done') return '#ef4444';
    return '#e2e8f0';
  };

  return (
    <>
      <div
        className="bg-white rounded-xl shadow-sm overflow-hidden transition-all active:scale-98"
        style={{ borderLeft: `4px solid ${getStatusColor()}` }}
      >
        <button
          onClick={() => setShowInstructions(true)}
          className="w-full p-4 text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: currentTheme.primary }}
              >
                <span className="text-white text-sm font-semibold">{user.initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 truncate">{activity.title}</h3>
                <p className="text-sm text-slate-600">{activity.time}</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-slate-400 flex-shrink-0" />
          </div>

          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStatusUpdate('done');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border-2 transition-all active:scale-95 ${
                status === 'done'
                  ? 'bg-emerald-500 border-emerald-500'
                  : 'bg-white border-emerald-500'
              }`}
            >
              <CheckCircle
                size={18}
                className={status === 'done' ? 'text-white' : 'text-emerald-500'}
              />
              <span className={`text-sm font-medium ${status === 'done' ? 'text-white' : 'text-slate-700'}`}>
                Klart
              </span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onStatusUpdate('not-done');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border-2 transition-all active:scale-95 ${
                status === 'not-done'
                  ? 'bg-red-500 border-red-500'
                  : 'bg-white border-red-500'
              }`}
            >
              <XCircle
                size={18}
                className={status === 'not-done' ? 'text-white' : 'text-red-500'}
              />
              <span className={`text-sm font-medium ${status === 'not-done' ? 'text-white' : 'text-slate-700'}`}>
                Inte Klart
              </span>
            </button>
          </div>
        </button>
      </div>

      {/* Instructions Modal */}
      {showInstructions && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-0 max-w-md mx-auto">
          <div className="bg-white rounded-t-3xl w-full max-h-[90vh] flex flex-col animate-slide-up">
            <div className="flex items-start justify-between p-5 border-b border-slate-200 flex-shrink-0">
              <div className="flex items-center gap-4 flex-1">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: currentTheme.primary }}
                >
                  <span className="text-white text-lg font-bold">{user.initials}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-slate-900">{activity.title}</h2>
                  <p className="text-sm text-slate-600">{user.fullName} • {activity.time}</p>
                </div>
              </div>
              <button
                onClick={() => setShowInstructions(false)}
                className="p-1 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
              >
                <X size={24} className="text-slate-600" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 space-y-4 min-h-0">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Instruktioner
                </p>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activity.instructions}
                </p>
              </div>

              {activity.reminderMinutesBefore && (
                <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                  <Bell size={18} />
                  <span>Påminnelse {activity.reminderMinutesBefore} minuter innan</span>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 space-y-3 bg-white flex-shrink-0 pb-24">
              <button
                onClick={() => {
                  onStatusUpdate('done');
                  setShowInstructions(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-all active:scale-95"
              >
                <CheckCircle size={22} />
                Markera som klart
              </button>

              <button
                onClick={() => {
                  onStatusUpdate('not-done');
                  setShowInstructions(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition-all active:scale-95"
              >
                <XCircle size={22} />
                Markera som inte klart
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}