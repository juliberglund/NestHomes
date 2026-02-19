import { useState } from 'react';
import { UserPlus, CalendarPlus, User as UserIcon, Mail, LogOut } from 'lucide-react';
import { User, AuthUser, Theme } from '../App';
import { Group, Role } from '../permissions';
import { AddUserDialog } from './AddUserDialog';
import { AddActivityDialog } from './AddActivityDialog';

interface AdminViewProps {
  users: User[];
  onAddUser: (user: User) => void;
  onAddActivity: (activity: any) => void;
  theme: Theme;
  authUser: AuthUser | null;
  onLogout: () => void;
  onThemeChange: (theme: Theme) => void;
  roles: Role[];
  groups: Group[];
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', secondary: '#8b5cf6', light: '#dbeafe', name: 'Ocean Blue' },
  green: { primary: '#10b981', secondary: '#059669', light: '#d1fae5', name: 'Fresh Green' },
  sunset: { primary: '#f59e0b', secondary: '#ef4444', light: '#fef3c7', name: 'Warm Sunset' }
};

export function AdminView({
  users,
  onAddUser,
  onAddActivity,
  theme,
  authUser,
  onLogout,
  onThemeChange,
  roles,
  groups
}: AdminViewProps) {
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const currentTheme = THEME_COLORS[theme];

  const handleLogout = () => {
    if (confirm('Är du säker på att du vill logga ut?')) {
      onLogout();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-6 max-w-md mx-auto">
      <div className="p-5 pb-3">
        <h1 className="text-3xl font-bold text-slate-900">Admin</h1>
        {authUser && (
          <p className="text-slate-600 mt-1">Inloggad som {authUser.name}</p>
        )}
      </div>

      <div className="px-4 space-y-6">
        {/* Quick Actions */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Snabbåtgärder
          </p>
          
          <button
            onClick={() => setShowAddUser(true)}
            className="w-full bg-white rounded-2xl shadow-sm p-4 flex items-center gap-4 transition-all active:scale-98"
            style={{ borderLeft: `4px solid ${currentTheme.primary}` }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: currentTheme.light }}
            >
              <UserPlus size={24} style={{ color: currentTheme.primary }} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-slate-900">Lägg till Brukare</h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Registrera en ny brukare i systemet
              </p>
            </div>
          </button>

          <button
            onClick={() => setShowAddActivity(true)}
            className="w-full bg-white rounded-2xl shadow-sm p-4 flex items-center gap-4 transition-all active:scale-98"
            style={{ borderLeft: `4px solid ${currentTheme.secondary}` }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: currentTheme.light }}
            >
              <CalendarPlus size={24} style={{ color: currentTheme.secondary }} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-slate-900">Lägg till Aktivitet</h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Skapa en ny aktivitet för en brukare
              </p>
            </div>
          </button>
        </div>

        {/* Account */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Konto
          </p>
          
          {authUser && (
            <div className="bg-white rounded-2xl shadow-sm p-4 space-y-3">
              <div className="flex items-center gap-3 py-2">
                <UserIcon size={20} className="text-slate-600" />
                <div className="flex-1">
                  <p className="text-xs text-slate-500">Namn</p>
                  <p className="font-medium text-slate-900">{authUser.name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 py-2 border-t border-slate-100">
                <Mail size={20} className="text-slate-600" />
                <div className="flex-1">
                  <p className="text-xs text-slate-500">E-post</p>
                  <p className="font-medium text-slate-900">{authUser.email}</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full bg-white rounded-2xl shadow-sm p-4 flex items-center justify-center gap-2 text-red-500 font-semibold transition-all active:scale-98"
          >
            <LogOut size={20} />
            Logga ut
          </button>
        </div>

        {/* Theme Selector */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Utseende
          </p>
          <div className="bg-white rounded-2xl shadow-sm p-4 space-y-3">
            <h3 className="font-semibold text-slate-900">Välj tema</h3>
            <div className="space-y-2">
              {(Object.keys(THEME_COLORS) as Theme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => onThemeChange(t)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all active:scale-95"
                  style={{
                    borderColor: theme === t ? THEME_COLORS[t].primary : '#e2e8f0',
                    backgroundColor: theme === t ? '#f8fafc' : '#ffffff'
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full"
                    style={{ backgroundColor: THEME_COLORS[t].primary }}
                  />
                  <span
                    className="font-medium"
                    style={{ color: theme === t ? THEME_COLORS[t].primary : '#334155' }}
                  >
                    {THEME_COLORS[t].name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* App Info */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
            Om appen
          </p>
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              NestHomes Vårdhantering
            </h3>
            <p className="text-sm text-slate-600 mb-3">Version 1.0.0</p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Ett enkelt och intuitivt system för att hantera dagliga aktiviteter för brukare på vårdboenden.
            </p>
          </div>
        </div>
      </div>

      <AddUserDialog
        isOpen={showAddUser}
        onClose={() => setShowAddUser(false)}
        onAdd={onAddUser}
        roles={roles}
        groups={groups}
      />

      <AddActivityDialog
        isOpen={showAddActivity}
        users={users}
        onClose={() => setShowAddActivity(false)}
        onAdd={onAddActivity}
      />
    </div>
  );
}
