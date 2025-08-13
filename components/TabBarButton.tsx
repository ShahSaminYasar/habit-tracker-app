import AntDesign from "@expo/vector-icons/AntDesign";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useEffect } from "react";
import { GestureResponderEvent, Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export default function TabBarButton({
  isFocused,
  onPress,
  onLongPress,
  color,
  label,
  routeName,
}: {
  isFocused: boolean;
  onPress: ((event: GestureResponderEvent) => void) | null | undefined;
  onLongPress: ((event: GestureResponderEvent) => void) | null | undefined;
  color: any;
  label: string;
  routeName: string;
}) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(
      typeof isFocused === "boolean" ? (isFocused ? 1 : 0) : isFocused,
      { duration: 240 }
    );
  }, [scale, isFocused]);

  const animatedTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scale.value, [0, 1], [1, 0]);

    return {
      opacity,
    };
  });

  const animatedIconStyle = useAnimatedStyle(() => {
    const scaleValue = interpolate(scale.value, [0, 1], [1, 1.02]);

    const top = interpolate(scale.value, [0, 1], [0, 7.2]);

    return {
      transform: [
        {
          scale: scaleValue,
        },
      ],
      top,
    };
  });

  const icons: any = {
    index: (props: any) => <AntDesign name="calendar" size={24} {...props} />,
    streaks: (props: any) => (
      <MaterialCommunityIcons
        name="lightning-bolt-outline"
        size={24}
        {...props}
      />
    ),
    new_habit: (props: any) => <FontAwesome6 name="add" size={24} {...props} />,
    // account: (props: any) => <Feather name="user" size={24} {...props} />,
  };

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabbarItem}
    >
      <Animated.View style={animatedIconStyle}>
        {icons[routeName](color)}
      </Animated.View>
      <Animated.Text
        numberOfLines={1}
        ellipsizeMode={"tail"}
        style={[
          color,
          animatedTextStyle,
          { fontSize: 10, textAlign: "center" },
        ]}
      >
        {label}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabbarItem: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 1,
  },
});
