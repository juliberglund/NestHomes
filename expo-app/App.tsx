import { useEffect, useMemo, useRef, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  NativeModules,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  WebView,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
} from "react-native-webview";
import * as Notifications from "expo-notifications";

const DEFAULT_URL = "http://localhost:5173";
const BACKGROUND = "#1f2a44";

// Try to infer the LAN IP from Metro so the WebView can reach the Vite server without manual config.
const getDevWebUrl = () => {
  const scriptURL = NativeModules?.SourceCode?.scriptURL;
  if (!scriptURL) return null;

  try {
    const { hostname } = new URL(scriptURL);
    if (!hostname) return null;
    return `http://${hostname}:5173`;
  } catch {
    return null;
  }
};

const forceIPv4Localhost = (url: string) => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "localhost") {
      parsed.hostname = "127.0.0.1";
      return parsed.toString();
    }
    return url;
  } catch {
    return url;
  }
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [webError, setWebError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastInfo, setLastInfo] = useState<string>("Initierar WebView...");
  const schedulingRef = useRef<{ currentIds: string[] }>({ currentIds: [] });

  const webUrl = useMemo(() => {
    const envUrl = process.env.EXPO_PUBLIC_WEB_URL;
    if (envUrl && envUrl.trim().length > 0) {
      return forceIPv4Localhost(envUrl.trim());
    }

    const devUrl = getDevWebUrl();
    if (devUrl) return forceIPv4Localhost(devUrl);

    return forceIPv4Localhost(DEFAULT_URL);
  }, []);

  useEffect(() => {
    console.log("WebView target URL:", webUrl);
  }, [webUrl]);

  const urlLooksValid = /^https?:\/\/\S+/i.test(webUrl);

  const onError = (event: WebViewErrorEvent) => {
    setWebError(
      event.nativeEvent.description || "Kunde inte läsa in webbsidan."
    );
  };

  const onHttpError = (event: WebViewHttpErrorEvent) => {
    const { statusCode, description } = event.nativeEvent;
    setWebError(
      `HTTP ${statusCode}: ${description || "Kunde inte läsa in webbsidan."}`
    );
  };
  const onLoadStart = () => {
    setWebError(null);
    setLoading(true);
    setLastInfo(`Laddar ${webUrl}`);
  };
  const onLoadEnd = () => {
    setLoading(false);
    setLastInfo(`Klar: ${webUrl}`);
  };

  const requestNotificationPermission = async () => {
    const existing = await Notifications.getPermissionsAsync();
    if (!existing.granted) {
      await Notifications.requestPermissionsAsync();
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }
  };

  const cancelPreviousSchedules = async () => {
    const ids = schedulingRef.current.currentIds;
    schedulingRef.current.currentIds = [];
    await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  };

  const toExpoWeekday = (jsWeekday: number) => (jsWeekday === 0 ? 1 : jsWeekday + 1);

  const scheduleActivities = async (activities: any[]) => {
    try {
      await cancelPreviousSchedules();

      const now = new Date();
      const newIds: string[] = [];

      for (const activity of activities) {
        const reminderMinutes = activity.reminderMinutesBefore ?? 15;
        const [hour, minute] = (activity.time || "00:00").split(":").map((v: string) => parseInt(v, 10) || 0);

        if (activity.isRecurring) {
          const days = activity.weekdays?.length
            ? activity.weekdays
            : activity.weekday !== undefined
              ? [activity.weekday]
              : [];

          for (const day of days) {
            const expoDay = toExpoWeekday(day);
            const triggerMinute = minute - reminderMinutes;
            const triggerHour = triggerMinute >= 0 ? hour : hour - 1;
            const normalizedMinute = (triggerMinute + 60) % 60;
            const normalizedHour = (triggerHour + 24) % 24;

            const id = await Notifications.scheduleNotificationAsync({
              content: {
                title: "Påminnelse",
                body: `${activity.title} för ${activity.userName || "brukare"} kl ${activity.time}`,
                data: { activityId: activity.id, userId: activity.userId },
              },
              trigger: {
                hour: normalizedHour,
                minute: normalizedMinute,
                repeats: true,
                weekday: expoDay,
              },
            });
            newIds.push(id);
          }
        } else if (activity.specificDate) {
          const scheduledTime = new Date(activity.specificDate);
          scheduledTime.setHours(hour, minute, 0, 0);
          const reminderTime = new Date(scheduledTime.getTime() - reminderMinutes * 60000);
          if (reminderTime > now) {
            const id = await Notifications.scheduleNotificationAsync({
              content: {
                title: "Påminnelse",
                body: `${activity.title} för ${activity.userName || "brukare"} kl ${activity.time}`,
                data: { activityId: activity.id, userId: activity.userId },
              },
              trigger: reminderTime,
            });
            newIds.push(id);
          }
        }
      }

      schedulingRef.current.currentIds = newIds;
    } catch (err) {
      console.warn("Misslyckades att schemalägga notiser", err);
    }
  };

  const onMessage = (event: any) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data || "{}");
      if (payload?.type === "auth-state") {
        // no-op: kept for compatibility if webview sends auth updates
        return;
      }
      if (payload?.type === "sync-activities" && Array.isArray(payload.activities)) {
        scheduleActivities(payload.activities);
      }
    } catch {
      // Ignore malformed messages
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  if (!urlLooksValid) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.card}>
          <Text style={styles.title}>Konfigurera Expo WebView</Text>
          <Text style={styles.paragraph}>
            Sätt en publik URL i miljövariabeln `EXPO_PUBLIC_WEB_URL` som pekar
            på den Vite-server eller statiska build där webbappen körs.
          </Text>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>1.</Text>
            <Text style={styles.paragraph}>
              Starta webben: `npm run dev -- --host` i projektroten.
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.bullet}>2.</Text>
            <Text style={styles.paragraph}>
              Kör Expo från `expo-app`: `EXPO_PUBLIC_WEB_URL=http://DIN-IP:5173
              npm start`.
            </Text>
          </View>
          <Text style={[styles.paragraph, styles.muted]}>
            Standardvärdet ({DEFAULT_URL}) fungerar bara i webbläget.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.webContainer}>
        {webError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Kunde inte läsa in sidan</Text>
            <Text style={styles.paragraph}>{webError}</Text>
            <Text style={[styles.paragraph, styles.muted]}>
              Kontrollera att webbadressen är nåbar från din telefon/dator.
            </Text>
          </View>
        ) : (
          <WebView
            style={[StyleSheet.absoluteFill, { backgroundColor: BACKGROUND }]}
            containerStyle={{ backgroundColor: BACKGROUND }}
            source={{ uri: webUrl }}
            originWhitelist={["*"]}
            startInLoadingState
            onLoadStart={onLoadStart}
            onLoadEnd={onLoadEnd}
            onMessage={onMessage}
            renderLoading={() => (
              <View style={styles.loading}>
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text style={styles.paragraph}>Laddar webbsidan...</Text>
              </View>
            )}
            onError={onError}
            onHttpError={onHttpError}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
          />
        )}
      </View>
      <View style={styles.debugBar}>
        <Text style={styles.debugText}>
          {webError
            ? `Fel: ${webError}`
            : loading
              ? `Laddar ${webUrl}...`
              : lastInfo}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
  webContainer: {
    flex: 1,
    backgroundColor: BACKGROUND,
    overflow: "hidden",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingBottom: 60,
  },
  errorBox: {
    flex: 1,
    margin: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff1f2",
    borderWidth: 1,
    borderColor: "#fecdd3",
    justifyContent: "center",
    gap: 8,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#9f1239",
  },
  card: {
    margin: 20,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 21,
    color: "#475569",
  },
  muted: {
    color: "#94a3b8",
  },
  listItem: {
    flexDirection: "row",
    gap: 8,
  },
  bullet: {
    fontWeight: "700",
    color: "#0f172a",
  },
  debugBar: {
    padding: 8,
    backgroundColor: "#0f172a",
  },
  debugText: {
    color: "#e2e8f0",
    fontSize: 12,
  },
});
