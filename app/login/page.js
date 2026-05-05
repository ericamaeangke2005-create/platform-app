"use client";

import { useState } from "react";
import { auth } from "../lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/");
    } catch (error) {
      console.error("Login error:", error);
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const register = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.push("/");
    } catch (error) {
      console.error("Registration error:", error);
      if (error.code === "auth/email-already-in-use") {
        setError("Email already registered. Try logging in instead.");
      } else if (error.code === "auth/weak-password") {
        setError("Password is too weak");
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-md space-y-4">

        <h1 className="text-2xl font-bold text-center">Login</h1>

        {error && (
          <div className="bg-red-600 text-white p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <input
          key="email-input"
          className="w-full p-3 text-black rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Email"
          value={email || ""}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          key="password-input"
          type="password"
          className="w-full p-3 text-black rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
          placeholder="Password"
          value={password || ""}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={login}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-blue-400 disabled:cursor-not-allowed p-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <button
          onClick={register}
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:bg-green-400 disabled:cursor-not-allowed p-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </div>
    </div>
  );
}