import { AuthProvider, useAuth } from "@/providers/AuthProvider";
import NetInfo from "@react-native-community/netinfo";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export const RouteGuard = ({ children }: { children: React.ReactNode }) => {
  const { user, sessionLoading } = useAuth();
  const segments = useSegments();

  // States
  const [isDeviceOnline, setIsDeviceOnline] = useState<boolean | null>(true);

  const router = useRouter();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsDeviceOnline(state.isConnected && state.isInternetReachable);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isDeviceOnline && segments[0] !== "no_internet") {
      return router.replace("/no_internet");
    }

    if (isDeviceOnline && segments[0] === "no_internet") {
      if (user) {
        return router.replace("/(tabs)");
      } else {
        return router.replace("/auth");
      }
    }

    if (!user && segments[0] !== "auth" && !sessionLoading) {
      return router.replace("/auth");
    } else if (user && segments[0] === "auth") {
      return router.replace("/(tabs)");
    }
  }, [segments, sessionLoading, user, isDeviceOnline]);

  return <>{children}</>;
};

export default function RootLayout() {
  const theme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <SafeAreaProvider>
          <PaperProvider>
            <RouteGuard>
              <StatusBar style={theme === "dark" ? "light" : "dark"} />
              <Stack screenOptions={{ animation: "ios_from_right" }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="auth"
                  options={{ title: "Authentication", headerShown: false }}
                />
                <Stack.Screen
                  name="account"
                  options={{ title: "Account", headerShown: true }}
                />
                <Stack.Screen
                  name="no_internet"
                  options={{
                    animation: "fade",
                    title: "No Internet",
                    headerShown: false,
                  }}
                />
              </Stack>
              <Toast />
            </RouteGuard>
          </PaperProvider>
        </SafeAreaProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
