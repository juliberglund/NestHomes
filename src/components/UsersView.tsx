import { ChevronRight, AlertCircle, Pill } from 'lucide-react';
import { User, Activity, Theme } from '../App';

interface UsersViewProps {
  users: User[];
  activities: Activity[];
  onUserClick: (userId: string) => void;
  theme: Theme;
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6' },
  green: { primary: '#10b981', secondary: '#059669' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444' }
};

const WEEKDAYS = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör'];

export function UsersView({ users, activities, onUserClick, theme }: UsersViewProps) {
  const currentTheme = THEME_COLORS[theme];

  const getUserActivities = (userId: string) => {
    return activities.filter(a => a.userId === userId);
  };

  const getWeekdaySchedule = (userId: string) => {
    const userActivities = getUserActivities(userId);
    const schedule: { [key: number]: Activity[] } = {};
    
    userActivities.forEach(activity => {
      if (activity.isRecurring) {
        if (activity.weekdays && activity.weekdays.length > 0) {
          activity.weekdays.forEach(day => {
            if (!schedule[day]) schedule[day] = [];
            schedule[day].push(activity);
          });
        } else if (activity.weekday !== undefined) {
          if (!schedule[activity.weekday]) schedule[activity.weekday] = [];
          schedule[activity.weekday].push(activity);
        }
      }
    });
    
    return schedule;
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-6 max-w-md mx-auto">
      <div className="p-5 pb-3">
        <h1 className="text-3xl font-bold text-slate-900">Brukare</h1>
        <p className="text-slate-600 mt-1">
          {users.length} {users.length === 1 ? 'brukare' : 'brukare'}
        </p>
      </div>

      <div className="px-4 space-y-3">
        {users.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">👥</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">
              Inga brukare ännu
            </h3>
            <p className="text-slate-600 text-sm">
              Lägg till brukare i Admin-sektionen
            </p>
          </div>
        ) : (
          users.map(user => {
            const userActivities = getUserActivities(user.id);
            const weekdaySchedule = getWeekdaySchedule(user.id);
            
            return (
              <button
                key={user.id}
                onClick={() => onUserClick(user.id)}
                className="w-full bg-white rounded-2xl shadow-sm p-4 text-left transition-all active:scale-98"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: currentTheme.primary }}
                  >
                    <span className="text-white text-lg font-bold">{user.initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">{user.fullName}</h3>
                    <p className="text-sm text-slate-600">
                      {userActivities.length} {userActivities.length === 1 ? 'aktivitet' : 'aktiviteter'}
                    </p>
                  </div>
                  <ChevronRight size={24} className="text-slate-400 flex-shrink-0" />
                </div>

                {user.allergies && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg mb-2 text-sm">
                    <AlertCircle size={16} className="text-amber-500 flex-shrink-0" />
                    <span className="text-slate-700 flex-1 truncate">
                      Allergier: {user.allergies}
                    </span>
                  </div>
                )}

                {user.medicationTimes && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg mb-2 text-sm">
                    <Pill size={16} className="text-blue-500 flex-shrink-0" />
                    <span className="text-slate-700 flex-1 truncate">
                      Medicin: {user.medicationTimes}
                    </span>
                  </div>
                )}

                {Object.keys(weekdaySchedule).length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                      Veckoschema
                    </p>
                    <div className="grid grid-cols-7 gap-2">
                      {[1, 2, 3, 4, 5, 6, 0].map(day => {
                        const hasActivities = weekdaySchedule[day] && weekdaySchedule[day].length > 0;
                        return (
                          <div
                            key={day}
                            className={`aspect-square rounded-lg border-2 flex flex-col items-center justify-center ${
                              hasActivities
                                ? 'border-current'
                                : 'border-slate-200 bg-white'
                            }`}
                            style={hasActivities ? {
                              backgroundColor: currentTheme.primary + '20',
                              borderColor: currentTheme.primary,
                              color: currentTheme.primary
                            } : {}}
                          >
                            <span className={`text-xs font-semibold ${hasActivities ? '' : 'text-slate-600'}`}>
                              {WEEKDAYS[day]}
                            </span>
                            {hasActivities && (
                              <span className="text-[10px] font-semibold mt-0.5">
                                {weekdaySchedule[day].length}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
