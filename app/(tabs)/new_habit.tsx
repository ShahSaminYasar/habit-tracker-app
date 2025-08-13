import {
  DATABASE_ID,
  databases,
  HABITS_COLLECTION_ID,
  ID,
} from "@/lib/appwrite";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, StyleSheet, View } from "react-native";
import {
  Button,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

export default function NewHabit() {
  const { colors } = useTheme();
  const { user } = useAuth();

  const router = useRouter();

  const frequency_options = ["daily", "weekly", "monthly"];

  type Frequency = (typeof frequency_options)[number];

  // States
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  // Functions
  const handleSubmit = async () => {
    if (!user) return Alert.alert("Error", "Not signed in.");

    setSaving(true);
    setErrorMsg("");

    try {
      await databases.createDocument(
        DATABASE_ID,
        HABITS_COLLECTION_ID,
        ID.unique(),
        {
          user_id: user.$id,
          title,
          description,
          frequency,
          streak_count: 0,
          last_completed: new Date().toISOString(),
          created_at: new Date().toISOString(),
        }
      );

      setSaving(false);
      setTitle("");
      setDescription("");
      setFrequency("daily");
      router.back();
    } catch (error) {
      setSaving(false);
      if (error instanceof Error) {
        return setErrorMsg(error.message);
      }
      return setErrorMsg("An error occured while saving the new habit data.");
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-start",
          marginBottom: 20,
          width: "auto",
        }}
      >
        <Text variant="headlineMedium" style={{ fontWeight: "900" }}>
          Add New Habit
        </Text>
      </View>

      <Text variant="bodyMedium">
        Add a habit today to shape a better tomorrow 🌱
      </Text>

      <View style={{ gap: 10 }}>
        {/* Title Input */}
        <TextInput
          value={title}
          onChangeText={setTitle}
          mode="outlined"
          label="Title"
          style={styles.textInput}
        />
        {/* Description Input */}
        <TextInput
          value={description}
          onChangeText={setDescription}
          mode="outlined"
          label="Description"
          style={styles.textInput}
        />
        {/* Frequency Input */}
        <SegmentedButtons
          value={frequency}
          onValueChange={setFrequency}
          buttons={frequency_options?.map((fq) => {
            return {
              value: fq,
              label: fq[0].toUpperCase() + fq.slice(1),
            };
          })}
          style={{ marginTop: 5 }}
        />
        {/* Error Message */}
        {errorMsg && <Text style={{ color: colors.error }}>{errorMsg}</Text>}
        {/* Submit Button */}
        <Button
          mode="contained"
          disabled={!title || saving}
          loading={saving}
          style={{ width: "100%", marginTop: 10 }}
          onPress={handleSubmit}
        >
          Add Habit
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  textInput: {
    width: "100%",
  },
});
