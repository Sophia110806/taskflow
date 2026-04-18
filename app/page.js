"use client";
// app/page.js  — Login / Landing page (US-1)
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { user, gitHubSignIn } = useUserAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);

  // If already authenticated, go straight to dashboard
  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  async function handleSignIn() {
    setLoading(true);
    setError(null);
    try {
      await gitHubSignIn();
      // onAuthStateChanged will update user → useEffect above fires
    } catch (err) {
      // User closed popup or auth failed — show a friendly message
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Sign-in failed. Please try again.");
      }
      setLoading(false);
    }
  }

  // While auth state is loading, show nothing to prevent flash
  if (user === undefined) return null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      {/* Decorative top accent */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-sage via-amber-DEFAULT to-rust" />

      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo / Brand */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">✓</span>
            <h1 className="font-display text-4xl font-bold text-ink tracking-tight">
              TaskFlow
            </h1>
          </div>
          <p className="text-ink-muted text-sm leading-relaxed">
            Plan your day with a clear task list<br />and live weather at a glance.
          </p>
        </div>

        {/* Sign-in card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-card p-8 border border-cream-200">
          <h2 className="font-display text-xl font-semibold text-ink mb-1">
            Welcome back
          </h2>
          <p className="text-ink-muted text-sm mb-6">
            Sign in to access your personal workspace.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-lg bg-rust-bg border border-rust/20 text-rust text-sm"
            >
              {error}
            </div>
          )}

          <button
            onClick={handleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-5 py-3
                       bg-ink text-cream-50 rounded-xl font-medium text-sm
                       hover:bg-ink-soft active:scale-[0.98]
                       disabled:opacity-60 disabled:cursor-not-allowed
                       shadow-sm"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-cream-300 border-t-transparent rounded-full animate-spin" />
                Connecting…
              </>
            ) : (
              <>
                {/* GitHub SVG icon */}
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.5-.3-5.2-1.3-5.2-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
                </svg>
                Sign in with GitHub
              </>
            )}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-ink-faint">
          Your tasks are private and tied to your GitHub account.
        </p>
      </div>
    </main>
  );
}
