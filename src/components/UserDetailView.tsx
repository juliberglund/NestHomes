import { useState } from 'react';
import { ArrowLeft, Clock, Edit2, Trash2, AlertCircle, Pill, Calendar } from 'lucide-react';
import { User, Activity, Theme } from '../App';
import { Crud, PermissionMap, Role, Group } from '../permissions';
import { EditActivityDialog } from './EditActivityDialog';
import { EditUserDialog } from './EditUserDialog';

interface UserDetailViewProps {
  user: User;
  activities: Activity[];
  onBack: () => void;
  onUpdateUser: (updatedUser: User) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateActivity: (updatedActivity: Activity) => void;
  onDeleteActivity: (activityId: string) => void;
  getActivityStatus: (activityId: string, date: string) => 'done' | 'not-done' | null;
  updateActivityStatus: (activityId: string, date: string, status: 'done' | 'not-done') => void;
  theme: Theme;
  getPermissionsForUser: (userId: string) => PermissionMap;
  getRolesForUser: (userId: string) => Role[];
  roles: Role[];
  groups: Group[];
}

const WEEKDAYS = [
  { value: 1, label: 'Måndag' },
  { value: 2, label: 'Tisdag' },
  { value: 3, label: 'Onsdag' },
  { value: 4, label: 'Torsdag' },
  { value: 5, label: 'Fredag' },
  { value: 6, label: 'Lördag' },
  { value: 0, label: 'Söndag' }
];

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6', light: '#dbeafe' },
  green: { primary: '#10b981', secondary: '#059669', light: '#d1fae5' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444', light: '#fef3c7' }
};

export function UserDetailView({ 
  user, 
  activities, 
  onBack, 
  onUpdateUser,
  onDeleteUser,
  onUpdateActivity,
  onDeleteActivity,
  theme,
  getPermissionsForUser,
  getRolesForUser,
  roles,
  groups
}: UserDetailViewProps) {
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [editingUser, setEditingUser] = useState(false);
  const currentTheme = THEME_COLORS[theme];
  const permissions = getPermissionsForUser(user.id);
  const userRoles = getRolesForUser(user.id);

  const getActivitiesForDay = (weekday: number) => {
    return activities
      .filter(a => {
        if (a.isRecurring && a.weekdays) {
          return a.weekdays.includes(weekday);
        }
        // Legacy support
        if (a.weekday !== undefined) {
          return a.weekday === weekday;
        }
        return false;
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  };

  const handleDeleteActivity = (activityId: string) => {
    if (confirm('Är du säker på att du vill radera denna aktivitet?')) {
      onDeleteActivity(activityId);
    }
  };

  const handleDeleteUser = () => {
    if (confirm(`Är du säker på att du vill radera ${user.fullName}? Alla aktiviteter för denna brukare kommer också att raderas.`)) {
      onDeleteUser(user.id);
    }
  };

  const oneTimeActivities = activities.filter(a => !a.isRecurring);

  const renderPermissionsRow = (entity: keyof PermissionMap, label: string) => {
    const flags = permissions[entity] || {};
    const crudOrder: Crud[] = ['c', 'r', 'u', 'd'];
    return (
      <div className="flex items-center gap-2 text-xs">
        <span className="w-20 font-semibold text-slate-600">{label}</span>
        <div className="flex gap-1 flex-wrap">
          {crudOrder.map(code => (
            <span
              key={code}
              className={`px-2 py-1 rounded-md border text-[11px] ${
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
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-4 flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-slate-900" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">{user.fullName}</h1>
          <p className="text-sm text-slate-600">
            {activities.length} {activities.length === 1 ? 'aktivitet' : 'aktiviteter'}
          </p>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* User Info Card */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: currentTheme.primary }}
            >
              <span className="text-white text-lg font-bold">{user.initials}</span>
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-slate-900">{user.fullName}</h2>
              <p className="text-sm text-slate-600">Initialer: {user.initials}</p>
            </div>
            <button
              onClick={() => setEditingUser(true)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              style={{ color: currentTheme.primary }}
            >
              <Edit2 size={20} />
            </button>
          </div>

          {user.allergies && (
            <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-lg mb-2">
              <AlertCircle size={18} className="text-amber-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-slate-500">Allergier</p>
                <p className="text-sm text-slate-900">{user.allergies}</p>
              </div>
            </div>
          )}

          {user.medicationTimes && (
            <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-lg mb-2">
              <Pill size={18} className="text-blue-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-slate-500">Medicintider</p>
                <p className="text-sm text-slate-900">{user.medicationTimes}</p>
              </div>
            </div>
          )}

          <div className="mt-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Roller & behörighet</p>
            <div className="flex flex-wrap gap-2">
              {userRoles.length > 0 ? (
                userRoles.map(role => (
                  <span
                    key={role.id}
                    className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-800"
                  >
                    {role.name}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">Ingen roll kopplad</span>
              )}
            </div>
            <div className="space-y-1">
              {renderPermissionsRow('user', 'User')}
              {renderPermissionsRow('activity', 'Activity')}
            </div>
          </div>

          <button
            onClick={handleDeleteUser}
            className="w-full flex items-center justify-center gap-2 py-3 mt-4 pt-4 border-t border-slate-200 text-red-500 font-semibold transition-all active:scale-95"
          >
            <Trash2 size={18} />
            Radera brukare
          </button>
        </div>

        {/* Week Schedule */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Veckoschema
          </p>
          {WEEKDAYS.map(day => {
            const dayActivities = getActivitiesForDay(day.value);
            if (dayActivities.length === 0) return null;

            return (
              <div key={day.value} className="bg-white rounded-2xl shadow-sm p-4">
                <h3 className="font-semibold text-slate-900 mb-3">{day.label}</h3>
                <div className="space-y-3">
                  {dayActivities.map(activity => (
                    <div key={activity.id} className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-sm text-slate-600 mb-1">
                          <Clock size={14} />
                          <span>{activity.time}</span>
                        </div>
                        <p className="font-semibold text-slate-900 mb-1">{activity.title}</p>
                        {activity.reminderMinutesBefore && (
                          <p className="text-xs text-slate-500">
                            Påminnelse {activity.reminderMinutesBefore} min innan
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => setEditingActivity(activity)}
                          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                          style={{ color: currentTheme.primary }}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteActivity(activity.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* One-time Activities */}
        {oneTimeActivities.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
              Engångsaktiviteter
            </p>
            {oneTimeActivities.map(activity => (
              <div key={activity.id} className="bg-white rounded-2xl shadow-sm p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-1">
                      <Calendar size={14} />
                      <span>{activity.specificDate}</span>
                      <span>•</span>
                      <Clock size={14} />
                      <span>{activity.time}</span>
                    </div>
                    <p className="font-semibold text-slate-900">{activity.title}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => setEditingActivity(activity)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      style={{ color: currentTheme.primary }}
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteActivity(activity.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingUser && (
        <EditUserDialog
          user={user}
          isOpen={editingUser}
          onClose={() => setEditingUser(false)}
          onUpdate={onUpdateUser}
          onDelete={handleDeleteUser}
          roles={roles}
          groups={groups}
        />
      )}

      {editingActivity && (
        <EditActivityDialog
          activity={editingActivity}
          isOpen={!!editingActivity}
          onClose={() => setEditingActivity(null)}
          onUpdate={onUpdateActivity}
          onDelete={() => handleDeleteActivity(editingActivity.id)}
        />
      )}
    </div>
  );
}
