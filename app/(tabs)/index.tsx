import {
  client,
  DATABASE_ID,
  databases,
  HABIT_COMPLETIONS_COLLECTION_ID,
  HABITS_COLLECTION_ID,
  ID,
  RealtimeResponse,
} from "@/lib/appwrite";
import { useAuth } from "@/providers/AuthProvider";
import { Habit, Habit_Completion } from "@/types/database.type";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Query } from "appwrite";
import { Link } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { Text, useTheme } from "react-native-paper";

export default function Index() {
  const { user } = useAuth();
  const { colors } = useTheme();

  // Refs
  const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});

  // States
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);
  const [completedHabitsObjs, setCompletedHabitsObjs] = useState<
    Habit_Completion[]
  >([]);

  useEffect(() => {
    if (user) {
      const habitsChannel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`;
      const unsubscribeHabits = client.subscribe(
        habitsChannel,
        (response: RealtimeResponse) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            fetchHabits();
          } else if (
            response.events.includes(
              "databases.*.collections.*.documents.*.update"
            )
          ) {
            fetchHabits();
          } else if (
            response.events.includes(
              "databases.*.collections.*.documents.*.delete"
            )
          ) {
            fetchHabits();
          }
        }
      );

      const habitCompletionsChannel = `databases.${DATABASE_ID}.collections.${HABIT_COMPLETIONS_COLLECTION_ID}.documents`;
      const unsubscribeHabitCompletions = client.subscribe(
        habitCompletionsChannel,
        (response: RealtimeResponse) => {
          if (
            response.events.includes(
              "databases.*.collections.*.documents.*.create"
            )
          ) {
            fetchCompletedHabits();
            fetchCompletedHabitsObjs();
          }
        }
      );

      // const habitCompletionsObjsChannel = `databases.${DATABASE_ID}.collections.${HABIT_COMPLETIONS_COLLECTION_ID}.documents`;
      // const unsubscribeHabitCompletionsObjs = client.subscribe(
      //   habitCompletionsObjsChannel,
      //   (response: RealtimeResponse) => {
      //     if (
      //       response.events.includes(
      //         "databases.*.collections.*.documents.*.create"
      //       )
      //     ) {
      //       fetchCompletedHabits();
      //     }
      //   }
      // );

      fetchCompletedHabitsObjs();
      fetchHabits();
      fetchCompletedHabits();

      return () => {
        unsubscribeHabits();
        unsubscribeHabitCompletions();
        // unsubscribeHabitCompletionsObjs();
      };
    }
  }, [user]);

  // Functions
  const fetchHabits = async () => {
    try {
      const res = await databases.listDocuments(
        DATABASE_ID!,
        HABITS_COLLECTION_ID!,
        [Query.equal("user_id", user?.$id ?? "")]
      );
      // console.log("HABITS:", res);
      setHabits(res.documents as Habit[]);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCompletedHabits = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    try {
      const res = await databases.listDocuments(
        DATABASE_ID!,
        HABIT_COMPLETIONS_COLLECTION_ID!,
        [
          Query.equal("user_id", user?.$id ?? ""),
          Query.greaterThanEqual("completed_at", today.toISOString()),
        ]
      );

      let docs = res.documents as Habit_Completion[];
      setCompletedHabits(docs.map((d) => d.habit_id));
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCompletedHabitsObjs = async () => {
    try {
      const res = await databases.listDocuments(
        DATABASE_ID!,
        HABIT_COMPLETIONS_COLLECTION_ID!,
        [Query.equal("user_id", user?.$id ?? "")]
      );

      let docs = res.documents as Habit_Completion[];
      setCompletedHabitsObjs(docs);
    } catch (error) {
      console.error(error);
    }
  };

  interface StreakData {
    streak: number;
    bestStreak: number;
    total: number;
  }

  const getStreakData = (habitId: string) => {
    const habitCompletions = completedHabitsObjs
      ?.filter((c) => c.habit_id === habitId)
      .sort(
        (a, b) =>
          new Date(a.completed_at).getTime() -
          new Date(b.completed_at).getTime()
      );

    if (habitCompletions?.length === 0) {
      return { streak: 0, bestStreak: 0, total: 0 };
    }

    // Streak Data
    let streak = 0;
    let bestStreak = 0;
    let total = habitCompletions?.length;

    let lastDate: Date | null = null;
    let currentStreak = 0;

    habitCompletions?.forEach((c) => {
      const date = new Date(c.completed_at);
      if (lastDate) {
        const diff =
          (date.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24);

        if (diff <= 1.5) {
          currentStreak += 1;
        } else {
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }

      if (currentStreak > bestStreak) bestStreak = currentStreak;
      streak = currentStreak;
      lastDate = date;
    });

    return { streak, bestStreak, total };
  };

  const habitStreaks = habits.map((habit) => {
    const { streak, bestStreak, total } = getStreakData(habit.$id);
    return { habit, streak, bestStreak, total };
  });

  const renderLeftActions = () => (
    <View style={styles.swipeActionLeft}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={32}
        color={"#fff"}
      />
    </View>
  );

  const renderRightActions = (habitId: string) => (
    <View style={styles.swipeActionRight}>
      {isCompleted(habitId) ? (
        <Text variant="labelLarge" style={{ color: "#fff", fontWeight: "900" }}>
          Completed
        </Text>
      ) : (
        <MaterialCommunityIcons
          name="check-circle-outline"
          size={32}
          color={"#fff"}
        />
      )}
    </View>
  );

  const handleDeleteHabit = async (id: string) => {
    Alert.alert(
      "Delete habit?",
      "Are you sure you want to delete the habit?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Yes, delete",
          style: "destructive",
          onPress: async () => {
            try {
              await databases.deleteDocument(
                DATABASE_ID!,
                HABITS_COLLECTION_ID!,
                id
              );

              const docRes = await databases.listDocuments(
                DATABASE_ID,
                HABIT_COMPLETIONS_COLLECTION_ID,
                [Query.equal("habit_id", id)]
              );

              const docsToDelete = docRes.documents;

              await Promise.all(
                docsToDelete.map((doc) => {
                  // console.log("DID:", doc.$id);
                  return databases.deleteDocument(
                    DATABASE_ID,
                    HABIT_COMPLETIONS_COLLECTION_ID,
                    doc?.$id
                  );
                })
              );
            } catch (error) {
              console.error(error);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleCompleteHabit = async (id: string) => {
    if (!user || !id || completedHabits?.includes(id)) return;

    const currentDateTime = new Date().toISOString();

    try {
      await databases.createDocument(
        DATABASE_ID!,
        HABIT_COMPLETIONS_COLLECTION_ID!,
        ID.unique(),
        {
          habit_id: id,
          user_id: user.$id,
          completed_at: currentDateTime,
        }
      );

      const habit = habits.find((h) => h.$id === id);
      if (!habit) return;

      await databases.updateDocument(DATABASE_ID!, HABITS_COLLECTION_ID!, id, {
        streak_count: habit.streak_count + 1,
        last_completed: currentDateTime,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const isCompleted = (habitId: string) => completedHabits?.includes(habitId);

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <Text variant="headlineMedium" style={{ fontWeight: "900" }}>
          Today&apos;s Habits
        </Text>

        <Link
          href={"/account"}
          style={{
            backgroundColor: colors?.inversePrimary,
            padding: 10,
            borderRadius: 100,
          }}
        >
          <Feather name="user" color={colors.primary} size={20} />
        </Link>
      </View>

      <ScrollView
        contentContainerStyle={{ gap: 8, paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      >
        {habits && habits.length > 0 ? (
          habitStreaks?.map((habit, index) => (
            <Swipeable
              key={habit.habit?.title + habit.habit?.$id}
              ref={(ref) => {
                swipeableRefs.current[habit.habit?.$id] = ref;
              }}
              containerStyle={{ padding: 5 }}
              overshootLeft={false}
              overshootRight={false}
              renderLeftActions={renderLeftActions}
              renderRightActions={() => renderRightActions(habit.habit?.$id)}
              onSwipeableOpen={(direction) => {
                if (direction === "left") {
                  handleDeleteHabit(habit.habit?.$id);
                } else if (direction === "right") {
                  handleCompleteHabit(habit.habit?.$id);
                }

                swipeableRefs.current[habit.habit?.$id]?.close();
              }}
            >
              <View
                key={habit.habit?.title + index}
                style={[
                  {
                    padding: 20,
                    backgroundColor: "#fff",
                    borderRadius: 10,
                    elevation: 4,
                    shadowColor: "#b4b4b4ff",
                  },
                  isCompleted(habit.habit?.$id) && {
                    backgroundColor: "rgba(205, 255, 207, 1)",
                  },
                ]}
              >
                <Text
                  variant="titleLarge"
                  style={{ fontWeight: "900", color: "#000" }}
                >
                  {habit?.habit?.title}
                </Text>
                <Text variant="bodyMedium" style={{ color: colors?.secondary }}>
                  {habit?.habit?.description}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 20,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      gap: 8,
                      alignItems: "center",
                      backgroundColor: "#fff3e0",
                      paddingVertical: 3,
                      paddingHorizontal: 7,
                      borderRadius: 20,
                    }}
                  >
                    <FontAwesome5 name="fire-alt" size={15} color="#ff9800" />
                    <Text
                      variant="labelMedium"
                      style={{ color: "#ff9800", fontWeight: "900" }}
                    >
                      {habit?.streak} day streak
                    </Text>
                  </View>

                  <Text
                    variant="labelMedium"
                    style={{
                      backgroundColor: "#efeeffff",
                      color: "#7c4dff",
                      paddingVertical: 3,
                      paddingHorizontal: 12,
                      borderRadius: 20,
                      fontWeight: "900",
                    }}
                  >
                    {habit?.habit?.frequency[0]?.toUpperCase()}
                    {habit?.habit?.frequency?.slice(1)}
                  </Text>
                </View>
              </View>
            </Swipeable>
          ))
        ) : (
          <Text
            variant="bodyLarge"
            style={{ textAlign: "center", marginVertical: 30 }}
          >
            Please add a new habit to get started 🌱
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeActionLeft: {
    backgroundColor: "#e53935",
    margin: 5,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "flex-start",
    flex: 1,
    paddingLeft: 15,
  },
  swipeActionRight: {
    backgroundColor: "#4caf50",
    margin: 5,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "flex-end",
    flex: 1,
    paddingRight: 15,
  },
});
