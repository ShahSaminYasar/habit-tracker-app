import { account } from "@/lib/appwrite";
import { ID, Models } from "appwrite";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";

type AuthContextType = {
  user: Models.User<Models.Preferences> | null;
  sessionLoading: boolean;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<string | void | null>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(
    null
  );
  const [sessionLoading, setSessionLoading] = useState<boolean>(true);

  useEffect(() => {
    getUser();
  }, [account]);

  const getUser = async () => {
    try {
      const session = await account.get();
      setUser(session);
      // console.log("SESSION", session);
    } catch (error) {
      setUser(null);
    } finally {
      setSessionLoading(false);
    }
  };

  //   Sign Up Function
  const signUp = async (name: string, email: string, password: string) => {
    try {
      await account.create(ID.unique(), email, password, name);
      await signIn(email, password);
      return null;
    } catch (error) {
      if (error instanceof Error) {
        return error?.message;
      }
      return "An error occured during signup";
    }
  };

  // Sign In Function
  const signIn = async (email: string, password: string) => {
    try {
      await account.createEmailPasswordSession(email, password);
      const userData = await account.get();
      //   console.log("USER DATA from Sign In:", userData);
      setUser(userData);
      return null;
    } catch (error) {
      if (error instanceof Error) {
        return error?.message;
      }
      return "An error occured during signin";
    }
  };

  //   Sign Out/Logout Function
  const signOut = async () => {
    try {
      if (!user?.$id)
        return Alert.alert("Logout failed", "You are already logged out.");
      await account.deleteSession("current");
      setUser(null);
    } catch (error) {
      console.log("Logout operation failed");
      if (error instanceof Error) {
        console.log("Logout Error:", error?.message);
        return error?.message;
      }
      return "An error occured during logout";
    }
    // console.log("Logged out");
    return null;
  };

  return (
    <AuthContext.Provider
      value={{ user, sessionLoading, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be inside of the AuthProvider");
  }

  return context;
};
