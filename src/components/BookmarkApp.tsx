"use client";

import { supabase } from "@/src/lib/supabaseClient";
import { useEffect, useState } from "react";



export default function BookmarkApp() {
  const [user, setUser] = useState<any>(null);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const [bookmarks, setBookmarks] = useState<any[]>([]);

  // ✅ Load User Session
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    getUser();

    // ✅ Listen login/logout changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // ✅ Fetch Bookmarks (Only current user)
  const fetchBookmarks = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setBookmarks(data || []);
  };

  // ✅ Load bookmarks after login
  useEffect(() => {
    if (user) fetchBookmarks();
  }, [user]);

  // ✅ Real-time updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("bookmark-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
        },
        () => {
          fetchBookmarks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // ✅ Google Login
  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

  // ✅ Logout
  const logout = async () => {
    await supabase.auth.signOut();
    setBookmarks([]);
  };

  // ✅ Add Bookmark
  const addBookmark = async () => {
    if (!user) return alert("Login first!");

    if (!title || !url) return alert("Enter title + url");

    const { error } = await supabase.from("bookmarks").insert([
      {
        user_id: user.id,
        title,
        url,
      },
    ]);

    if (error) {
      alert("Insert error: " + error.message);
    } else {
      setTitle("");
      setUrl("");
    }
  };

  // ✅ Delete Bookmark
  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-xl">
      <h1 className="text-2xl font-bold text-center mb-6">
        Smart Bookmark App 🔖
      </h1>

      {/* ✅ Login Section */}
      {!user ? (
        <button
          onClick={signInWithGoogle}
          className="w-full bg-black text-white py-2 rounded-lg"
        >
          Sign in with Google
        </button>
      ) : (
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm">
            Logged in as: <b>{user.email}</b>
          </p>

          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded-lg"
          >
            Logout
          </button>
        </div>
      )}

      {/* ✅ Add Bookmark Form */}
      {user && (
        <div className="space-y-3 mb-6">
          <input
            type="text"
            placeholder="Bookmark Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-2 rounded"
          />

          <input
            type="text"
            placeholder="Bookmark URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full border p-2 rounded"
          />

          <button
            onClick={addBookmark}
            className="w-full bg-blue-600 text-white py-2 rounded-lg"
          >
            Add Bookmark
          </button>
        </div>
      )}

      {/* ✅ Bookmark List */}
      {user && (
        <div>
          <h2 className="font-semibold mb-2">Your Bookmarks</h2>

          {bookmarks.length === 0 ? (
            <p className="text-gray-500">No bookmarks yet.</p>
          ) : (
            <ul className="space-y-3">
              {bookmarks.map((b) => (
                <li
                  key={b.id}
                  className="flex justify-between items-center border p-2 rounded"
                >
                  <a
                    href={b.url}
                    target="_blank"
                    className="text-blue-600 underline"
                  >
                    {b.title}
                  </a>

                  <button
                    onClick={() => deleteBookmark(b.id)}
                    className="text-red-500 font-bold"
                  >
                    ❌
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
