import { useAuth } from "@/providers/AuthProvider";
import { View } from "react-native";
import { Button, Text, useTheme } from "react-native-paper";

export default function Account() {
  const { signOut, user } = useAuth();
  const { colors } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        gap: 10,
        padding: 25,
        backgroundColor: colors.background,
      }}
    >
      <Text variant="headlineMedium" style={{ fontWeight: "800" }}>
        Account Details
      </Text>
      <Text variant="bodyLarge">Name: {user?.name}</Text>
      <Text variant="bodyLarge">Email: {user?.email}</Text>
      <Text variant="bodyLarge">
        Account created at:{" "}
        {new Date(user?.$createdAt || "").toLocaleString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </Text>
      <Button mode="contained" onPress={() => signOut()} icon={"logout"}>
        Sign Out
      </Button>
    </View>
  );
}
