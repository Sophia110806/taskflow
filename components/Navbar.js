"use client";
// components/Navbar.js
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar({ user, onSignOut }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await onSignOut();
      router.replace("/");
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-10 bg-cream-50/90 backdrop-blur-md border-b border-cream-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <span className="text-sage text-lg font-bold">✓</span>
          <span className="font-display font-semibold text-ink text-lg tracking-tight">
            TaskFlow
          </span>
        </div>

        {/* User + sign-out */}
        <div className="flex items-center gap-3">
          {/* Avatar */}
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName ?? "User avatar"}
              className="w-7 h-7 rounded-full border border-cream-300 object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-sage-bg border border-sage/20 flex items-center justify-center text-xs font-medium text-sage">
              {(user.displayName?.[0] ?? "U").toUpperCase()}
            </div>
          )}

          <span className="hidden sm:block text-sm text-ink-soft font-medium truncate max-w-[140px]">
            {user.displayName ?? user.email}
          </span>

          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="px-3 py-1.5 text-xs font-medium text-ink-muted border border-cream-300
                       rounded-lg hover:bg-cream-100 active:scale-95 disabled:opacity-50"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </header>
  );
}
