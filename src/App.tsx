import { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { UsersView } from './components/UsersView';
import { AdminView } from './components/AdminView';
import { UserDetailView } from './components/UserDetailView';
import { NotificationToast } from './components/NotificationToast';
import { LoginView } from './components/LoginView';

export interface User {
  id: string;
  initials: string;
  fullName: string;
  allergies?: string;
  medicationTimes?: string;
}

export interface Activity {
  id: string;
  userId: string;
  title: string;
  time: string;
  weekdays?: number[]; // For recurring activities
  weekday?: number; // Legacy support
  specificDate?: string; // For one-time activities
  instructions: string;
  isRecurring: boolean;
  reminderMinutesBefore?: number; // Minutes before activity to send reminder
}

export interface ActivityStatus {
  activityId: string;
  date: string;
  status: 'done' | 'not-done' | null;
}

export interface AuthUser {
  email: string;
  name: string;
}

export type Theme = 'blue' | 'green' | 'sunset';

type View = 'home' | 'users' | 'admin' | 'user-detail';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [theme, setTheme] = useState<Theme>('blue');
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  
  const [users, setUsers] = useState<User[]>([
    { id: '1', initials: 'N.N', fullName: 'Nicklas', allergies: 'Laktosintolerant, Pollen', medicationTimes: '10:00, 15:00' },
    { id: '2', initials: 'A', fullName: 'Anna' },
    { id: '3', initials: 'MHA', fullName: 'Maria Andersson' }
  ]);
  
  const [activities, setActivities] = useState<Activity[]>([
    { id: '1', userId: '1', title: 'Vattengympa', time: '10:00', weekdays: [1, 3], instructions: 'Gå fram till Nicklas dörr, knacka en gång. Säg "Dags för vattengympa". Hjälp Nicklas med att ta på sig badkläder och ta med handduk.', isRecurring: true, reminderMinutesBefore: 30 },
    { id: '2', userId: '1', title: 'Städning', time: '14:00', weekdays: [1, 2, 3, 4, 5], instructions: 'Städa Nicklas rum. Börja med att dammsuga golvet, torka av ytor, bädda sängen och tömma papperskorgen.', isRecurring: true, reminderMinutesBefore: 15 },
    { id: '3', userId: '2', title: 'Medicinering', time: '09:00', weekdays: [1, 2, 3, 4, 5, 6, 0], instructions: 'Ge Anna morgonmedicin enligt doseringsschema. Kontrollera att Anna tar alla tabletter. Dokumentera i medicinjournalen.', isRecurring: true, reminderMinutesBefore: 10 },
    { id: '4', userId: '3', title: 'Promenad', time: '15:00', weekdays: [1, 3, 5], instructions: 'Gå en promenad med Maria i 30 minuter. Ta med mobiltelefon och nyckel. Maria behöver hjälp med jackan.', isRecurring: true, reminderMinutesBefore: 15 }
  ]);

  const [activityStatuses, setActivityStatuses] = useState<ActivityStatus[]>([]);
  const [notifications, setNotifications] = useState<Activity[]>([]);

  const addUser = (user: User) => {
    setUsers([...users, user]);
  };

  const updateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const deleteUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
    setActivities(activities.filter(a => a.userId !== userId));
    if (selectedUserId === userId) {
      setCurrentView('users');
      setSelectedUserId(null);
    }
  };

  const addActivity = (activity: Activity) => {
    setActivities([...activities, activity]);
  };

  const updateActivity = (updatedActivity: Activity) => {
    setActivities(activities.map(a => a.id === updatedActivity.id ? updatedActivity : a));
  };

  const deleteActivity = (activityId: string) => {
    setActivities(activities.filter(a => a.id !== activityId));
  };

  const updateActivityStatus = (activityId: string, date: string, status: 'done' | 'not-done') => {
    const existingIndex = activityStatuses.findIndex(
      s => s.activityId === activityId && s.date === date
    );

    if (existingIndex !== -1) {
      const currentStatus = activityStatuses[existingIndex].status;
      
      if (currentStatus === status) {
        const updated = activityStatuses.filter((_, index) => index !== existingIndex);
        setActivityStatuses(updated);
      } else {
        const updated = [...activityStatuses];
        updated[existingIndex] = { activityId, date, status };
        setActivityStatuses(updated);
      }
    } else {
      setActivityStatuses([...activityStatuses, { activityId, date, status }]);
    }
  };

  const getActivityStatus = (activityId: string, date: string): 'done' | 'not-done' | null => {
    const status = activityStatuses.find(
      s => s.activityId === activityId && s.date === date
    );
    return status ? status.status : null;
  };

  const getTodaysActivities = (date: Date) => {
    const weekday = date.getDay();
    const dateString = date.toISOString().split('T')[0];
    
    return activities.filter(activity => {
      // For one-time activities
      if (!activity.isRecurring && activity.specificDate) {
        return activity.specificDate === dateString;
      }
      
      // For recurring activities
      if (activity.isRecurring) {
        // New format with multiple weekdays
        if (activity.weekdays && activity.weekdays.length > 0) {
          return activity.weekdays.includes(weekday);
        }
        // Legacy format with single weekday
        if (activity.weekday !== undefined) {
          return activity.weekday === weekday;
        }
      }
      
      return false;
    });
  };

  const dismissNotification = (activityId: string) => {
    setNotifications(notifications.filter(n => n.id !== activityId));
  };

  // Clean up old one-time activities
  useEffect(() => {
    const cleanupOldActivities = () => {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      setActivities(prevActivities => 
        prevActivities.filter(activity => {
          // Keep all recurring activities
          if (activity.isRecurring) return true;
          
          // Remove one-time activities that are in the past
          if (activity.specificDate && activity.specificDate < yesterday) {
            return false;
          }
          
          return true;
        })
      );
    };

    // Run cleanup once on mount and then once per day
    cleanupOldActivities();
    const interval = setInterval(cleanupOldActivities, 86400000); // 24 hours
    return () => clearInterval(interval);
  }, []);

  // Check for notifications with reminder time
  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();
      const todaysActivities = getTodaysActivities(now);
      
      todaysActivities.forEach(activity => {
        const reminderMinutes = activity.reminderMinutesBefore || 15;
        
        // Calculate reminder time
        const [hours, minutes] = activity.time.split(':').map(Number);
        const activityTime = new Date(now);
        activityTime.setHours(hours, minutes, 0, 0);
        
        const reminderTime = new Date(activityTime.getTime() - reminderMinutes * 60000);
        const nowTime = new Date(now.getTime());
        nowTime.setSeconds(0, 0);
        
        // Check if it's time for the reminder (within 1 minute window)
        if (Math.abs(reminderTime.getTime() - nowTime.getTime()) < 60000) {
          if (!notifications.find(n => n.id === activity.id)) {
            setNotifications(prev => [...prev, activity]);
          }
        }
      });
    };

    // Check every minute
    checkNotifications();
    const interval = setInterval(checkNotifications, 60000);
    return () => clearInterval(interval);
  }, [activities, notifications]);

  const handleUserClick = (userId: string) => {
    setSelectedUserId(userId);
    setCurrentView('user-detail');
  };

  const handleBackToUsers = () => {
    setCurrentView('users');
    setSelectedUserId(null);
  };

  const handleLogin = (email: string, name: string) => {
    setAuthUser({ email, name });
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthUser(null);
    setCurrentView('home');
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 max-w-md mx-auto">
      {currentView === 'home' && (
        <HomeView
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          activities={getTodaysActivities(selectedDate)}
          users={users}
          getActivityStatus={getActivityStatus}
          updateActivityStatus={updateActivityStatus}
          theme={theme}
        />
      )}
      
      {currentView === 'users' && (
        <UsersView
          users={users}
          activities={activities}
          onUserClick={handleUserClick}
          theme={theme}
        />
      )}
      
      {currentView === 'admin' && (
        <AdminView
          users={users}
          onAddUser={addUser}
          onAddActivity={addActivity}
          theme={theme}
          authUser={authUser}
          onLogout={handleLogout}
          onThemeChange={setTheme}
        />
      )}
      
      {currentView === 'user-detail' && selectedUserId && (
        <UserDetailView
          user={users.find(u => u.id === selectedUserId)!}
          activities={activities.filter(a => a.userId === selectedUserId)}
          onBack={handleBackToUsers}
          onUpdateUser={updateUser}
          onDeleteUser={deleteUser}
          onUpdateActivity={updateActivity}
          onDeleteActivity={deleteActivity}
          getActivityStatus={getActivityStatus}
          updateActivityStatus={updateActivityStatus}
          theme={theme}
        />
      )}

      <Navigation currentView={currentView} onViewChange={setCurrentView} theme={theme} />

      {notifications.map(notification => {
        const user = users.find(u => u.id === notification.userId);
        return (
          <NotificationToast
            key={notification.id}
            activity={notification}
            user={user!}
            onDismiss={() => dismissNotification(notification.id)}
            onMarkDone={() => {
              const dateString = new Date().toISOString().split('T')[0];
              updateActivityStatus(notification.id, dateString, 'done');
              dismissNotification(notification.id);
            }}
            theme={theme}
          />
        );
      })}
    </div>
  );
}
