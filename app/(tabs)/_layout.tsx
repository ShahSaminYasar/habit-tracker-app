import TabBar from "@/components/TabBar";
import { Tabs } from "expo-router";
import { useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: 25,
        paddingHorizontal: 20,
        paddingVertical: 5,
      }}
    >
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          animation: "none",
          sceneStyle: { backgroundColor: colors?.background },
          headerShown: false,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: colors?.background,
          },
          headerTitleAlign: "center",
          headerTintColor: colors.primary,
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Today's Habits" }} />
        <Tabs.Screen name="streaks" options={{ title: "Streaks" }} />
        <Tabs.Screen name="new_habit" options={{ title: "Add Habit" }} />
      </Tabs>
    </SafeAreaView>
  );
}
