"use client";
// context/AuthContext.js
import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, githubProvider } from "@/lib/firebase";

const AuthContext = createContext(null);

/**
 * Wraps the application and provides authentication state + helpers
 * to all child components via useUserAuth().
 */
export function AuthProvider({ children }) {
  // undefined = still loading, null = signed out, object = signed in
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser ?? null);
    });
    return () => unsubscribe();
  }, []);

  async function gitHubSignIn() {
    // signInWithPopup returns a UserCredential; caller can use .user if needed
    const credential = await signInWithPopup(auth, githubProvider);
    return credential.user;
  }

  async function firebaseSignOut() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, gitHubSignIn, firebaseSignOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useUserAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useUserAuth must be used inside <AuthProvider>");
  return ctx;
}
