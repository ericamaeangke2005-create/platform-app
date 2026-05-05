"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "../lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

export default function AuthGuard({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
        router.push("/login");
      }
      setLoading(false);
    });

    return () => unsub();
  }, [router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <>
      {/* HEADER WITH LOGOUT */}
      <div className="bg-gray-900 border-b border-gray-700 p-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="text-white text-lg font-bold">
            Assignment Manager
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-300 text-sm">
              Welcome, {user.email}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-white transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* PAGE CONTENT */}
      {children}
    </>
  );
}