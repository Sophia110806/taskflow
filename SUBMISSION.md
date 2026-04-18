# CPRG 306 — Phase 1 Submission
**Project:** TaskFlow — A Todo List with Weather  
**Student:** Sophia Canonizado

---

## Submission Links

- **Deployment:** https://taskflow-opa0s26bz-sophia110806s-projects.vercel.app/
- **GitHub Repo:** https://github.com/Sophia110806/taskflow

---

## Self-Assessment — /40

### Code Quality — /10

**Self-assessed mark: 9/10**

The codebase is organised into clear, single-responsibility modules: `lib/firebase.js` handles only initialisation, `lib/weather.js` handles only API calls, each component does one job. Naming is consistent (camelCase functions, PascalCase components, SCREAMING_SNAKE for constants like `WMO` and `FILTERS`). React patterns are used correctly throughout — `useEffect` for side effects and subscriptions, controlled inputs with `useState`, `onSnapshot` for real-time data rather than polling.

One deliberate architectural choice worth noting is the use of optimistic updates for all three mutating operations (add, toggle, delete). Rather than waiting for Firestore to confirm before updating the UI, the state is updated immediately and rolled back if the write fails. This gives the app a much snappier feel on slower connections. Each rollback path is handled, which is the detail that's easy to skip.

The auth guard uses `useEffect` + `router.replace` rather than a middleware file, which keeps it simple and compatible with Firebase's client-side auth model. The `user === undefined` loading state prevents the redirect from firing before Firebase has resolved the initial auth check.

I subtracted one mark because there is no dedicated error boundary component — errors are managed with local `useState` inside `TodoList` and `WeatherWidget` rather than a shared `<ErrorBoundary>`. This is functional but not ideal for a production codebase.

---

### Usability and Interface Design — /10

**Self-assessed mark: 8/10**

All five user stories flow without friction. The login page is intentionally minimal — logo, one-line description, one button — so a new user immediately understands what to do. On the dashboard, the two-column layout (tasks left, weather right) mirrors the wireframe and makes good use of horizontal space on larger screens.

User feedback is present at every async operation: spinners during loading, error banners with dismiss buttons, overdue due dates highlighted in rust-red, a "remaining" counter in the filter bar, and a real-time timestamp on the weather result. The delete button uses a `group-hover` pattern so it only appears when the user hovers a task row, keeping the list visually clean at a glance.

The filter tabs use `role="tablist"` and `aria-selected`, the checkbox has a proper `aria-label` that names the task, and the error banners use `role="alert"` so they are announced by screen readers.

I subtracted two marks because the date input's appearance varies across browsers (there is no fully custom date picker), and on mobile the date input is narrow enough that the form row feels cramped. Both are solvable with more time.

---

### Feature Implementation — /10

**Self-assessed mark: 10/10**

Every feature in the project brief is implemented:

| Feature | User Story | Status |
|---|---|---|
| GitHub Sign-In | US-1 | ✅ Firebase Auth popup, error handling, redirect |
| Sign Out | US-1 | ✅ Clears auth state, redirects to `/` |
| Auth Guard | US-1 | ✅ `useEffect` redirect on `/dashboard` |
| Add Todo | US-2 | ✅ Title required (1–100 chars), optional due date, Firestore write + optimistic state |
| View Todos | US-2 | ✅ Real-time `onSnapshot`, sorted `createdAt` descending |
| Complete Todo | US-3 | ✅ Checkbox → Firestore `updateDoc` + optimistic toggle |
| Delete Todo | US-4 | ✅ Firestore `deleteDoc` + optimistic removal |
| Filter Todos | US-3 | ✅ All / Active / Completed — client-side, no extra reads |
| Weather Widget | US-5 | ✅ Geocoding API → lat/lng → Forecast API → temp + wind + condition |

All items listed as out-of-scope (editing todos, priority levels, multi-user sharing, weather forecasts, additional auth providers) are correctly absent.

---

### Code Security and Error Handling — /10

**Self-assessed mark: 8/10**

Security is addressed at several layers. The Firestore security rules (documented in the README) use `request.auth.uid == userId` so no user can read or write another user's todos — enforcement happens server-side, not just in the UI. Firebase environment variables are all `NEXT_PUBLIC_*` which is correct for a client-side app; the values themselves (API key, project ID) are safe to expose because Firestore access is gated by auth rules, not by key secrecy.

On the form side, the add-todo form validates title presence and enforces the 100-character limit before any Firestore write is attempted. The `maxLength={101}` attribute prevents the browser from submitting longer values silently.

Error handling distinguishes between user-facing messages (plain English, displayed in the UI) and developer-facing logs (`console.error` with the raw error object). The auth popup correctly swallows `auth/popup-closed-by-user` without showing an error, since closing the popup is intentional user behaviour.

I subtracted two marks because there is no rate-limiting on the weather search (a user could spam the Open-Meteo API), and the optimistic rollback on failed Firestore writes re-inserts the item at the front of the list rather than its original position, which is a minor but visible inconsistency.

---

**Total Self-Assessed: 35/40**

---

## Project Reflection

### Depth of Reflection

Building TaskFlow clarified something that is easy to overlook: the gap between "it works in the happy path" and "it works for a real user." The first version of the todo list had no optimistic updates — every add, toggle, and delete waited for Firestore to confirm before updating the screen. On a fast local connection this was invisible. Testing on a throttled connection (using DevTools network throttling to simulate 3G) made it obviously broken-feeling. Implementing optimistic updates meant also implementing rollback paths, which forced me to think carefully about what state transitions are reversible and what the user should see if one fails. That single decision — switching from await-then-update to update-then-await — had the biggest impact on the perceived quality of the app.

---

### Challenges Faced

**Firebase Auth + Next.js 16 App Router**
The initial challenge was understanding where Firebase's client-side SDK can actually run. In Next.js 16, every file in the App Router is a Server Component by default. Firebase Auth uses browser APIs (`window`, `localStorage`) that don't exist on the server. The solution was to mark every component that touches Firebase with `"use client"` at the top, and to initialise Firebase inside `lib/firebase.js` (which is only ever imported by client components). The `AuthProvider` needed `"use client"` because it uses `useEffect` and `useState`.

The auth guard was a specific sub-problem. The naive approach — checking `user` synchronously — caused a flash where the dashboard would momentarily render for a logged-out user before the redirect fired. The fix was the three-state model: `undefined` (loading), `null` (signed out), and a user object (signed in). Rendering `null` while `user === undefined` prevents any flash.

**Firestore real-time listener cleanup**
The first implementation of `TodoList` set up a `onSnapshot` listener in a `useEffect` but did not return the unsubscribe function. This caused a memory leak and React dev-mode warning: the snapshot callback would try to call `setTodos` after the component had unmounted (for example, after signing out and being redirected). Returning `() => unsubscribe()` from the effect fixed this and is a pattern that applies to any long-lived subscription in React.

**Open-Meteo date parsing**
When displaying due dates, using `new Date("2025-06-15")` parses the string as UTC midnight, which means in UTC-7 (Calgary) it renders as June 14. The fix was splitting the string manually (`dateStr.split("-")`) and constructing a local-timezone date with `new Date(y, m - 1, d)`. This is a subtle bug that only appears in timezones behind UTC and is easy to miss if testing from a UTC machine.

---

### Accomplishments

**Real-time sync without polling**
Using `onSnapshot` instead of a one-time `getDocs` means the todo list updates instantly if the user has the app open in two tabs. This is not a listed requirement, but it comes for free with the real-time listener pattern and makes the app feel noticeably more live.

**Optimistic UI for all mutations**
All three write operations (add, toggle, delete) update local state before awaiting Firestore, with proper rollbacks. This is an accomplishment because it requires thinking through the state machine for each operation — what is the pre-change state, what is the post-change state, and how do you restore the pre-change state on failure — rather than just writing the happy path.

**WMO weather code mapping**
The Open-Meteo API returns numeric weather codes (WMO standard). Building a complete lookup table for all 30+ codes (with labels and emojis) and a graceful fallback for unmapped codes means the weather widget is genuinely informative rather than displaying a raw number. This took time to research and cross-reference against the WMO documentation but results in a much more useful UI.

---

### Unresolved Issues and Unimplemented Features

**No edit functionality**
Per the project brief, editing existing todo titles is out of scope. A user who misspells a task must delete it and re-add it. This is the most noticeable usability gap. It was excluded to keep the scope achievable for Phase 1 but would be the first thing added in a follow-up.

**No weather forecast**
The weather widget shows only current conditions, not a multi-day forecast. Open-Meteo's API supports daily forecasts with the same free endpoint, so this would be straightforward to add — the main constraint is UI space and scope creep.

**Date input inconsistency across browsers**
The native `<input type="date">` renders differently in Safari, Firefox, and Chrome. A custom date picker component (or a library like `react-datepicker`) would give consistent appearance but was deemed out of scope for Phase 1.

**Weather search rate limiting**
There is no debounce or cooldown on the weather search. A user clicking the "Go" button repeatedly would fire multiple API calls in quick succession. Adding a simple loading-state disable (which is present) helps, but a debounce on the input or a cooldown timer would be more robust.

**Optimistic rollback position**
When a Firestore write fails and an item is rolled back, it re-appears at the top of the list rather than its original position. Fixing this would require storing the item's original index before the optimistic removal, which adds complexity for an edge case that requires a network failure to trigger.
