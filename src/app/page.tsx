"use client";

import { supabase } from "@/src/lib/supabaseClient";
import { useEffect, useState } from "react";
import BookmarkApp from "@/src/components/BookmarkApp";

export default function Home() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
  }, []);

  // Google Login
  const loginWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

  // Logout
  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      {!user ? (
        <button
          onClick={loginWithGoogle}
          className="bg-black text-white px-6 py-3 rounded-xl text-lg"
        >
          Login with Google
        </button>
      ) : (
        <>
          <div className="flex justify-between w-full max-w-xl mb-6">
            <h1 className="font-bold text-lg">
              Welcome, {user.email}
            </h1>

            <button
              onClick={logout}
              className="bg-red-500 text-white px-4 py-2 rounded-xl"
            >
              Logout
            </button>
          </div>

          <BookmarkApp />
        </>
      )}
    </main>
  );
}
