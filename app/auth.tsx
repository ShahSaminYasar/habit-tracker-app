import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { Button, Text, TextInput, useTheme } from "react-native-paper";

export default function AuthPage() {
  const [signUpMode, setSignUpMode] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>("");
  const [authenticating, setAuthenticating] = useState<boolean>(false);

  const { colors } = useTheme();
  const { signUp, signIn } = useAuth();

  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password) return setErrorMsg("Please fill in all fields!");

    if (password.length < 6)
      return setErrorMsg("Password must be at least 6 characters long!");

    setAuthenticating(true);
    setErrorMsg(null);

    if (signUpMode) {
      const error = await signUp(name, email, password);
      if (error) {
        setErrorMsg(error);
        return setAuthenticating(false);
      }
    } else {
      const error = await signIn(email, password);
      if (error) {
        setErrorMsg(error);
        return setAuthenticating(false);
      }
    }

    return router.replace("/(tabs)");
  };

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
        },
      ]}
      behavior={Platform.OS === "ios" ? "padding" : "padding"}
    >
      <View style={[styles.form]}>
        {/* Title */}
        <Text variant="headlineMedium" style={{ textAlign: "center" }}>
          {signUpMode ? "Sign Up" : "Sign In"}
        </Text>
        {/* Name Input */}
        {signUpMode && (
          <TextInput
            mode="outlined"
            label={"Name"}
            keyboardType="default"
            value={name}
            onChangeText={setName}
          />
        )}
        {/* Email Input */}
        <TextInput
          mode="outlined"
          label={"Email"}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
        {/* Password Input */}
        <TextInput
          mode="outlined"
          secureTextEntry={true}
          label={"Password"}
          value={password}
          onChangeText={setPassword}
          autoCapitalize={"none"}
        />

        {errorMsg && (
          <Text variant="labelLarge" style={{ color: "red" }}>
            {errorMsg}
          </Text>
        )}

        {/* Submit Button */}
        <Button
          mode="contained"
          disabled={authenticating}
          loading={authenticating}
          style={{ marginTop: 10 }}
          onPress={handleAuth}
        >
          {signUpMode ? "Sign Up" : "Sign In"}
        </Button>
      </View>

      <Button
        mode="text"
        style={{
          marginTop: 12,
        }}
        onPress={() => {
          setSignUpMode((prev) => !prev);
          setErrorMsg("");
        }}
      >
        {signUpMode
          ? "Already have an account? Sign in"
          : "Don't have an account? Sign up"}
      </Button>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignContent: "center",
    padding: 25,
  },
  form: {
    paddingVertical: 25,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#000",
    gap: 10,
  },
});
