import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Activity, User, Theme } from '../App';
import { ActivityBlock } from './ActivityBlock';

interface HomeViewProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  activities: Activity[];
  users: User[];
  getActivityStatus: (activityId: string, date: string) => 'done' | 'not-done' | null;
  updateActivityStatus: (activityId: string, date: string, status: 'done' | 'not-done') => void;
  theme: Theme;
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6', light: '#dbeafe' },
  green: { primary: '#10b981', secondary: '#059669', light: '#d1fae5' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444', light: '#fef3c7' }
};

export function HomeView({
  selectedDate,
  onDateChange,
  activities,
  users,
  getActivityStatus,
  updateActivityStatus,
  theme
}: HomeViewProps) {
  const currentTheme = THEME_COLORS[theme];

  const formatWeekday = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long'
    };
    return date.toLocaleDateString('sv-SE', options);
  };

  const formatDayMonth = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long'
    };
    return date.toLocaleDateString('sv-SE', options);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const previousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    onDateChange(newDate);
  };

  const nextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    onDateChange(newDate);
  };

  const dateString = selectedDate.toISOString().split('T')[0];
  const sortedActivities = [...activities].sort((a, b) => a.time.localeCompare(b.time));

  const completedCount = sortedActivities.filter(
    activity => getActivityStatus(activity.id, dateString) === 'done'
  ).length;
  const totalCount = sortedActivities.length;

  return (
    <div className="min-h-screen bg-slate-50 pb-6 max-w-md mx-auto">
      <div className="p-4 space-y-4">
        {/* Date Navigation */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={previousDay}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors active:scale-95"
            >
              <ChevronLeft size={24} className="text-slate-600" />
            </button>
            
            <div className="flex-1 text-center">
              <h2 className="text-2xl font-bold text-slate-900 capitalize mb-1">
                {formatWeekday(selectedDate)}
              </h2>
              <p className="text-slate-600">{formatDayMonth(selectedDate)}</p>
              <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                {isToday(selectedDate) && (
                  <span
                    className="px-3 py-1 rounded-full text-sm font-medium"
                    style={{ backgroundColor: currentTheme.light, color: currentTheme.primary }}
                  >
                    Idag
                  </span>
                )}
                {totalCount > 0 && (
                  <span className="px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-700 font-medium">
                    {completedCount}/{totalCount} klara
                  </span>
                )}
              </div>
            </div>
            
            <button
              onClick={nextDay}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors active:scale-95"
            >
              <ChevronRight size={24} className="text-slate-600" />
            </button>
          </div>
        </div>

        {/* Activities List */}
        <div className="space-y-3">
          {sortedActivities.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📅</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">
                Inga aktiviteter idag
              </h3>
              <p className="text-slate-600 text-sm">Njut av en lugn dag!</p>
            </div>
          ) : (
            sortedActivities.map(activity => {
              const user = users.find(u => u.id === activity.userId);
              const status = getActivityStatus(activity.id, dateString);
              
              return (
                <ActivityBlock
                  key={activity.id}
                  activity={activity}
                  user={user!}
                  status={status}
                  onStatusUpdate={(status) => updateActivityStatus(activity.id, dateString, status)}
                  theme={theme}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
