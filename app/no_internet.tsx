import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import { Button, Text, useTheme } from "react-native-paper";

export default function NoInternet() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View
      style={{
        backgroundColor: colors.background,
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 30,
        gap: 2,
      }}
    >
      <Text
        variant="displaySmall"
        style={{
          fontWeight: "900",
          textAlign: "center",
          color: "rgb(255,0,0)",
          marginBottom: 10,
        }}
      >
        No Internet!
      </Text>

      <Text
        variant="titleMedium"
        style={{ textAlign: "center", color: "#000", fontWeight: "900" }}
      >
        You are not connected to the internet.
      </Text>
      <Text
        variant="bodySmall"
        style={{ textAlign: "center", color: "#5b5b5bff" }}
      >
        Make sure you have an active internet connection to load your habits
        data.
      </Text>
      <Button
        onPress={() => {
          router.replace("/(tabs)");
        }}
        icon={"refresh"}
        style={{
          marginTop: 10,
        }}
      >
        Try again
      </Button>
    </View>
  );
}
