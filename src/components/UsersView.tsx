import { ChevronRight, AlertCircle, Pill } from 'lucide-react';
import { User, Activity, Theme } from '../App';
import { Crud, PermissionMap, Role } from '../permissions';

interface UsersViewProps {
  users: User[];
  activities: Activity[];
  onUserClick: (userId: string) => void;
  theme: Theme;
  getPermissionsForUser: (userId: string) => PermissionMap;
  getRolesForUser: (userId: string) => Role[];
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6' },
  green: { primary: '#10b981', secondary: '#059669' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444' }
};

const WEEKDAYS = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör'];

export function UsersView({ users, activities, onUserClick, theme, getPermissionsForUser, getRolesForUser }: UsersViewProps) {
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

  const renderPermissionsRow = (permissions: PermissionMap, entity: keyof PermissionMap, label: string) => {
    const flags = permissions[entity] || {};
    const crudOrder: Crud[] = ['c', 'r', 'u', 'd'];
    return (
      <div className="flex items-center gap-2 text-[11px]">
        <span className="w-16 font-semibold text-slate-600">{label}</span>
        <div className="flex gap-1">
          {crudOrder.map(code => (
            <span
              key={code}
              className={`px-2 py-1 rounded-md border ${
                flags[code]
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              {code.toUpperCase()}
            </span>
          ))}
        </div>
      </div>
    );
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
            const permissions = getPermissionsForUser(user.id);
            const userRoles = getRolesForUser(user.id);
            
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

                {userRoles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {userRoles.map(role => (
                      <span key={role.id} className="px-2 py-1 text-[11px] font-semibold rounded-full bg-slate-100 text-slate-800">
                        {role.name}
                      </span>
                    ))}
                  </div>
                )}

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

                <div className="mt-2 space-y-1">
                  {renderPermissionsRow(permissions, 'user', 'User')}
                  {renderPermissionsRow(permissions, 'activity', 'Activity')}
                </div>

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
