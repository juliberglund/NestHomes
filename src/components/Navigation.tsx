import { Home, Users, Settings } from 'lucide-react';
import { Theme } from '../App';

interface NavigationProps {
  currentView: 'home' | 'users' | 'admin' | 'user-detail';
  onViewChange: (view: 'home' | 'users' | 'admin') => void;
  theme: Theme;
}

const THEME_COLORS = {
  blue: { primary: '#3b82f6', light: '#dbeafe' },
  green: { primary: '#10b981', light: '#d1fae5' },
  sunset: { primary: '#f59e0b', light: '#fef3c7' }
};

export function Navigation({ currentView, onViewChange, theme }: NavigationProps) {
  const currentTheme = THEME_COLORS[theme];
  
  const isActive = (view: string) => currentView === view;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 max-w-md mx-auto">
      <div className="flex justify-around items-center px-4 py-2 safe-bottom">
        <button
          onClick={() => onViewChange('home')}
          className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all active:scale-95"
          style={{
            backgroundColor: isActive('home') ? currentTheme.light : 'transparent'
          }}
        >
          <Home
            size={24}
            color={isActive('home') ? currentTheme.primary : '#64748b'}
            fill={isActive('home') ? currentTheme.primary : 'none'}
          />
        </button>

        <button
          onClick={() => onViewChange('users')}
          className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all active:scale-95"
          style={{
            backgroundColor: isActive('users') || isActive('user-detail') ? currentTheme.light : 'transparent'
          }}
        >
          <Users
            size={24}
            color={isActive('users') || isActive('user-detail') ? currentTheme.primary : '#64748b'}
            fill={isActive('users') || isActive('user-detail') ? currentTheme.primary : 'none'}
          />
        </button>

        <button
          onClick={() => onViewChange('admin')}
          className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all active:scale-95"
          style={{
            backgroundColor: isActive('admin') ? currentTheme.light : 'transparent'
          }}
        >
          <Settings
            size={24}
            color={isActive('admin') ? currentTheme.primary : '#64748b'}
            fill={isActive('admin') ? currentTheme.primary : 'none'}
          />
        </button>
      </div>
    </nav>
  );
}
