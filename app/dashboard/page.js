"use client";
// app/dashboard/page.js  — Protected main page (US-1 auth guard)
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/context/AuthContext";
import Navbar     from "@/components/Navbar";
import TodoList   from "@/components/TodoList";
import WeatherWidget from "@/components/WeatherWidget";

export default function DashboardPage() {
  const { user, firebaseSignOut } = useUserAuth();
  const router = useRouter();

  // Auth guard: redirect unauthenticated visitors to login (US-1)
  useEffect(() => {
    if (user === null) router.replace("/");
  }, [user, router]);

  // Show nothing while auth state is resolving
  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} onSignOut={firebaseSignOut} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {/* Welcome line */}
        <div className="mb-6 animate-fade-in">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Good{greeting()},{" "}
            <span className="text-sage">{firstName(user.displayName)}</span>
          </h2>
          <p className="text-ink-muted text-sm mt-1">
            {new Date().toLocaleDateString("en-CA", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Two-column layout: tasks (left) + weather (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start animate-slide-up">
          <TodoList uid={user.uid} />
          <WeatherWidget />
        </div>
      </main>
    </div>
  );
}

// ── helpers ──────────────────────────────────────────────────────────────────

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return " morning";
  if (h < 17) return " afternoon";
  return " evening";
}

function firstName(displayName) {
  if (!displayName) return "there";
  return displayName.split(" ")[0];
}
