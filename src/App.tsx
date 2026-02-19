import { useState, useEffect } from "react";
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  deleteDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { Navigation } from "./components/Navigation";
import { HomeView } from "./components/HomeView";
import { UsersView } from "./components/UsersView";
import { AdminView } from "./components/AdminView";
import { UserDetailView } from "./components/UserDetailView";
import { NotificationToast } from "./components/NotificationToast";
import { LoginView } from "./components/LoginView";
import { db } from "./firebase";
import {
  Role,
  Group,
  PermissionMap,
  buildPermissionMap,
  getRolesForUser,
} from "./permissions";

export interface User {
  id: string;
  initials: string;
  fullName: string;
  allergies?: string;
  medicationTimes?: string;
  roleIds?: string[];
  groupIds?: string[];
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
  status: "done" | "not-done" | null;
  userId?: string;
}

export interface AuthUser {
  email: string;
  name: string;
}

export type Theme = "blue" | "green" | "sunset";

type View = "home" | "users" | "admin" | "user-detail";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [theme, setTheme] = useState<Theme>("blue");
  const [currentView, setCurrentView] = useState<View>("home");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);

  const [activityStatuses, setActivityStatuses] = useState<ActivityStatus[]>(
    [],
  );
  const [notifications, setNotifications] = useState<Activity[]>([]);
  const [dismissedNotifications, setDismissedNotifications] = useState<
    Set<string>
  >(new Set());

  const postAuthStateToNative = (authenticated: boolean) => {
    if (typeof window !== "undefined") {
      const bridge = (window as any).ReactNativeWebView;
      if (bridge?.postMessage) {
        bridge.postMessage(
          JSON.stringify({ type: "auth-state", authenticated }),
        );
      }
    }
  };

  const postActivitiesToNative = () => {
    if (typeof window === "undefined") return;
    const bridge = (window as any).ReactNativeWebView;
    if (!bridge?.postMessage) return;

    const payload = activities.map((activity) => {
      const user = users.find((u) => u.id === activity.userId);
      return {
        id: activity.id,
        title: activity.title,
        userId: activity.userId,
        userName: user?.fullName,
        time: activity.time,
        isRecurring: activity.isRecurring,
        weekdays: activity.weekdays,
        weekday: activity.weekday,
        specificDate: activity.specificDate,
        reminderMinutesBefore: activity.reminderMinutesBefore,
      };
    });

    bridge.postMessage(
      JSON.stringify({ type: "sync-activities", activities: payload }),
    );
  };

  // Real-time sync from Firestore
  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(
        snapshot.docs.map((doc) => {
          const data = doc.data() as User;
          return { ...data, id: data.id || doc.id };
        }),
      );
    });
    const unsubActivities = onSnapshot(
      collection(db, "activities"),
      (snapshot) => {
        setActivities(
          snapshot.docs.map((doc) => {
            const data = doc.data() as Activity;
            return { ...data, id: data.id || doc.id };
          }),
        );
      },
    );
    const unsubStatuses = onSnapshot(
      collection(db, "activityStatuses"),
      (snapshot) => {
        setActivityStatuses(
          snapshot.docs.map((doc) => {
            const data = doc.data() as ActivityStatus;
            return { ...data, activityId: data.activityId || doc.id };
          }),
        );
      },
    );
    const unsubRoles = onSnapshot(collection(db, "roles"), (snapshot) => {
      setRoles(
        snapshot.docs.map((doc) => {
          const data = doc.data() as Role;
          return { ...data, id: doc.id };
        }),
      );
    });
    const unsubGroups = onSnapshot(collection(db, "groups"), (snapshot) => {
      setGroups(
        snapshot.docs.map((doc) => {
          const data = doc.data() as Group;
          return { ...data, id: doc.id };
        }),
      );
    });

    return () => {
      unsubUsers();
      unsubActivities();
      unsubStatuses();
      unsubRoles();
      unsubGroups();
    };
  }, []);

  const addUser = (user: User) => {
    const id = user.id || newId();
    const payload = { ...user, id };
    setUsers((prev) => [...prev.filter((u) => u.id !== id), payload]);
    setDoc(doc(db, "users", id), payload).catch(console.error);
  };

  const updateUser = (updatedUser: User) => {
    setDoc(doc(db, "users", updatedUser.id), updatedUser, {
      merge: true,
    }).catch(console.error);
  };

  const deleteUser = async (userId: string) => {
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, "users", userId));

      const userActivities = await getDocs(
        query(collection(db, "activities"), where("userId", "==", userId)),
      );
      userActivities.forEach((a) => batch.delete(doc(db, "activities", a.id)));

      const userStatuses = await getDocs(
        query(
          collection(db, "activityStatuses"),
          where("userId", "==", userId),
        ),
      );
      userStatuses.forEach((s) =>
        batch.delete(doc(db, "activityStatuses", s.id)),
      );

      await batch.commit();

      if (selectedUserId === userId) {
        setCurrentView("users");
        setSelectedUserId(null);
      }
    } catch (err) {
      console.error("Failed to delete user", err);
    }
  };

  const addActivity = (activity: Activity) => {
    const id = activity.id || newId();
    const payload = { ...activity, id };
    setActivities((prev) => [...prev.filter((a) => a.id !== id), payload]);
    setDoc(doc(db, "activities", id), payload).catch(console.error);
  };

  const updateActivity = (updatedActivity: Activity) => {
    setDoc(doc(db, "activities", updatedActivity.id), updatedActivity, {
      merge: true,
    }).catch(console.error);
  };

  const deleteActivity = async (activityId: string) => {
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, "activities", activityId));
      const relatedStatuses = await getDocs(
        query(
          collection(db, "activityStatuses"),
          where("activityId", "==", activityId),
        ),
      );
      relatedStatuses.forEach((s) =>
        batch.delete(doc(db, "activityStatuses", s.id)),
      );
      await batch.commit();
    } catch (err) {
      console.error("Failed to delete activity", err);
    }
  };

  const updateActivityStatus = (
    activityId: string,
    date: string,
    status: "done" | "not-done",
  ) => {
    const statusId = `${activityId}_${date}`;
    const existing = activityStatuses.find(
      (s) => s.activityId === activityId && s.date === date,
    );
    const activity = activities.find((a) => a.id === activityId);
    const userId = activity?.userId;

    if (existing && existing.status === status) {
      // Optimistic remove
      setActivityStatuses((prev) =>
        prev.filter(
          (s) => !(s.activityId === activityId && s.date === date),
        ),
      );
      deleteDoc(doc(db, "activityStatuses", statusId)).catch(console.error);
      return;
    }

    // Optimistic set
    setActivityStatuses((prev) => [
      ...prev.filter((s) => !(s.activityId === activityId && s.date === date)),
      { activityId, date, status, userId },
    ]);

    setDoc(
      doc(db, "activityStatuses", statusId),
      { activityId, date, status, userId },
      { merge: true },
    ).catch(console.error);
  };

  const getActivityStatus = (
    activityId: string,
    date: string,
  ): "done" | "not-done" | null => {
    const status = activityStatuses.find(
      (s) => s.activityId === activityId && s.date === date,
    );
    return status ? status.status : null;
  };

  const getTodaysActivities = (date: Date) => {
    const weekday = date.getDay();
    const dateString = date.toISOString().split("T")[0];

    return activities.filter((activity) => {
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
    const todayKey = `${activityId}_${new Date()
      .toISOString()
      .split("T")[0]}`;
    setDismissedNotifications(
      (prev) => new Set([...Array.from(prev), todayKey]),
    );
    setNotifications(notifications.filter((n) => n.id !== activityId));
  };

  // Check for notifications with reminder time
  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();
      const dateString = now.toISOString().split("T")[0];
      const todaysActivities = getTodaysActivities(now);

      todaysActivities.forEach((activity) => {
        const reminderMinutes = activity.reminderMinutesBefore || 15;

        // Calculate reminder time
        const [hours, minutes] = activity.time.split(":").map(Number);
        const activityTime = new Date(now);
        activityTime.setHours(hours, minutes, 0, 0);

        const reminderTime = new Date(
          activityTime.getTime() - reminderMinutes * 60000,
        );
        const nowTime = new Date(now.getTime());
        nowTime.setSeconds(0, 0);

        const status = getActivityStatus(activity.id, dateString);
        const dismissedKey = `${activity.id}_${dateString}`;
        const dismissed = dismissedNotifications.has(dismissedKey);

        // Check if it's time for the reminder (within 1 minute window)
        if (
          !status &&
          !dismissed &&
          Math.abs(reminderTime.getTime() - nowTime.getTime()) < 60000
        ) {
          if (!notifications.find((n) => n.id === activity.id)) {
            setNotifications((prev) => [...prev, activity]);
          }
        }
      });
    };

    // Check every minute
    checkNotifications();
    const interval = setInterval(checkNotifications, 60000);
    return () => clearInterval(interval);
  }, [activities, notifications, dismissedNotifications, activityStatuses]);

  const handleUserClick = (userId: string) => {
    setSelectedUserId(userId);
    setCurrentView("user-detail");
  };

  const handleBackToUsers = () => {
    setCurrentView("users");
    setSelectedUserId(null);
  };

  const handleLogin = (email: string, name: string) => {
    setAuthUser({ email, name });
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthUser(null);
    setCurrentView("home");
  };

  const getRolesForUserId = (userId: string): Role[] => {
    const user = users.find((u) => u.id === userId);
    if (!user) return [];
    return getRolesForUser(user.roleIds, user.groupIds, roles, groups);
  };

  const getPermissionsForUser = (userId: string): PermissionMap => {
    const resolvedRoles = getRolesForUserId(userId);
    return buildPermissionMap(resolvedRoles);
  };

  useEffect(() => {
    postAuthStateToNative(isAuthenticated);
  }, [isAuthenticated]);

  useEffect(() => {
    postActivitiesToNative();
  }, [activities, users]);

  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 max-w-md mx-auto">
      {currentView === "home" && (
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

      {currentView === "users" && (
        <UsersView
          users={users}
          activities={activities}
          onUserClick={handleUserClick}
          theme={theme}
          getPermissionsForUser={getPermissionsForUser}
          getRolesForUser={getRolesForUserId}
        />
      )}

      {currentView === "admin" && (
        <AdminView
          users={users}
          onAddUser={addUser}
          onAddActivity={addActivity}
          theme={theme}
          authUser={authUser}
          onLogout={handleLogout}
          onThemeChange={setTheme}
          roles={roles}
          groups={groups}
        />
      )}

      {currentView === "user-detail" && selectedUserId && (
        <UserDetailView
          user={users.find((u) => u.id === selectedUserId)!}
          activities={activities.filter((a) => a.userId === selectedUserId)}
          onBack={handleBackToUsers}
          onUpdateUser={updateUser}
          onDeleteUser={deleteUser}
          onUpdateActivity={updateActivity}
          onDeleteActivity={deleteActivity}
          getActivityStatus={getActivityStatus}
          updateActivityStatus={updateActivityStatus}
          theme={theme}
          getPermissionsForUser={getPermissionsForUser}
          getRolesForUser={getRolesForUserId}
          roles={roles}
          groups={groups}
        />
      )}

      <Navigation
        currentView={currentView}
        onViewChange={setCurrentView}
        theme={theme}
      />

      {notifications.map((notification) => {
        const user = users.find((u) => u.id === notification.userId);
        return (
          <NotificationToast
            key={notification.id}
            activity={notification}
            user={user!}
            onDismiss={() => dismissNotification(notification.id)}
            onMarkDone={() => {
              const dateString = new Date().toISOString().split("T")[0];
              updateActivityStatus(notification.id, dateString, "done");
              const key = `${notification.id}_${dateString}`;
              setDismissedNotifications(
                (prev) => new Set([...Array.from(prev), key]),
              );
              dismissNotification(notification.id);
            }}
            theme={theme}
          />
        );
      })}
    </div>
  );
}
