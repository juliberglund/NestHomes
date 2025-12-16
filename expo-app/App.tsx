import { useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  NativeModules,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  WebView,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
} from "react-native-webview";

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

export default function App() {
  const [webError, setWebError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastInfo, setLastInfo] = useState<string>("Initierar WebView...");

  const webUrl = useMemo(() => {
    const envUrl = process.env.EXPO_PUBLIC_WEB_URL;
    if (envUrl && envUrl.trim().length > 0) {
      return envUrl.trim();
    }

    const devUrl = getDevWebUrl();
    return devUrl || DEFAULT_URL;
  }, []);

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
});
