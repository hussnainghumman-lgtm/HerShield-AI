
import React, { createContext, useContext, useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const ensureUserProfile = async (firebaseUser) => {
    if (!db || !firebaseUser?.uid) return "Safe";
    const userRef = doc(db, "users", firebaseUser.uid);
    try {
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        return userDoc.data()?.safetyStatus || "Safe";
      }
      await setDoc(
        userRef,
        {
          name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Member",
          email: firebaseUser.email || "",
          safetyStatus: "Safe",
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      console.error("Could not load or initialize user profile:", error);
    }
    return "Safe";
  };

  // Check whether a user is already signed in.
  useEffect(() => {
    if (!auth) {
      setUser(null);
      setLoading(false);
      return;
    }

    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const savedStatus = await ensureUserProfile(firebaseUser);
        if (!active) return;

        setUser({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email.split("@")[0],
          email: firebaseUser.email,
          safetyStatus: savedStatus,
        });
      } else {
        if (!active) return;
        setUser(null);
      }

      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Register a new Firebase user.
  const register = async ({ name, email, password }) => {
    if (!auth || !db) {
      throw new Error(
        "Firebase is not configured. Set VITE_FIREBASE_* variables in .env."
      );
    }

    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name,
    });

    await setDoc(doc(db, "users", result.user.uid), {
      name,
      email,
      safetyStatus: "Safe",
      createdAt: serverTimestamp(),
    });

    const newUser = {
      uid: result.user.uid,
      name,
      email,
      safetyStatus: "Safe",
    };

    setUser(newUser);
    return newUser;
  };

  // Sign in an existing Firebase user.
  const login = async ({ email, password }) => {
    if (!auth) {
      throw new Error(
        "Firebase is not configured. Set VITE_FIREBASE_* variables in .env."
      );
    }

    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const savedStatus = await ensureUserProfile(result.user);

    const signedInUser = {
      uid: result.user.uid,
      name: result.user.displayName || email.split("@")[0],
      email: result.user.email,
      safetyStatus: savedStatus,
    };

    setUser(signedInUser);
    return signedInUser;
  };

  // Update the user's safety status in Firestore.
  const updateSafetyStatus = async (status) => {
    if (!auth?.currentUser || !db) return;

    await setDoc(
      doc(db, "users", auth.currentUser.uid),
      {
        safetyStatus: status,
        lastCheckIn: serverTimestamp(),
      },
      { merge: true }
    );

    setUser((currentUser) => ({
      ...currentUser,
      safetyStatus: status,
    }));
  };

  // Send password reset email.
  const resetPassword = async (email) => {
    if (!auth) {
      throw new Error(
        "Firebase is not configured. Set VITE_FIREBASE_* variables in .env."
      );
    }
    const trimmed = typeof email === "string" ? email.trim() : "";
    if (!trimmed) {
      throw new Error("Please enter your account email address first.");
    }
    await sendPasswordResetEmail(auth, trimmed);
  };

  // Sign out.
  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        resetPassword,
        updateSafetyStatus,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
