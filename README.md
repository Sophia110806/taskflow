# TaskFlow

A personal productivity web application built with Next.js 16.2. Authenticated users can manage a private todo list stored in Cloud Firestore and check live weather conditions for any city via the Open-Meteo API.

---

## Live Demo

> _Add your Vercel deployment URL here after deploying._

## GitHub Repository

> _Add your repo URL here._

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2 (App Router) |
| Language | JavaScript (ES2023) |
| Styling | Tailwind CSS 3 |
| Auth | Firebase Authentication (GitHub OAuth) |
| Database | Cloud Firestore |
| Weather | Open-Meteo Geocoding + Forecast API |
| Deployment | Vercel |

---

## Features

- **GitHub Sign-In** — Firebase Auth popup; on success redirects to `/dashboard`
- **Auth Guard** — Unauthenticated users are redirected from `/dashboard` to `/`
- **Add Todo** — Title (1–100 chars, required) + optional due date; optimistically rendered
- **View Todos** — Real-time Firestore listener (`onSnapshot`), sorted newest-first
- **Complete Todo** — Checkbox toggles `completed` field; optimistic update
- **Delete Todo** — Removes document; optimistic update with rollback on error
- **Filter Todos** — Client-side All / Active / Completed tabs; no extra Firestore reads
- **Weather Widget** — Geocodes any city name, fetches current temperature, wind, condition

---

## Local Setup

### Prerequisites

- Node.js 20.9.0 or later
- A Firebase project with:
  - **Authentication** → GitHub provider enabled
  - **Firestore Database** created (start in test mode for development)

### 1. Clone and install

```bash
git clone <your-repo-url>
cd taskflow
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your Firebase project values from **Firebase Console → Project Settings → Your apps → Web app**:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### 3. Firebase: Enable GitHub OAuth

1. Go to **Firebase Console → Authentication → Sign-in method**
2. Enable **GitHub**
3. Copy the **OAuth redirect URI** shown (e.g. `https://your-project.firebaseapp.com/__/auth/handler`)
4. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**
5. Set **Homepage URL** to `http://localhost:3000` (update after deploying)
6. Set **Authorization callback URL** to the Firebase redirect URI
7. Copy the **Client ID** and **Client Secret** back into Firebase

### 4. Firestore Security Rules

In **Firebase Console → Firestore → Rules**, replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/todos/{todoId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

This ensures each user can only read and write their own todos.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push your repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo
3. In **Environment Variables**, add all six `NEXT_PUBLIC_FIREBASE_*` values
4. Deploy
5. Update your GitHub OAuth App's **Homepage URL** and **Authorization callback URL** to use your Vercel domain

---

## Project Structure

```
taskflow/
├── app/
│   ├── globals.css          # Global styles + Google Fonts import
│   ├── layout.js            # Root layout — wraps app with AuthProvider
│   ├── page.js              # Login page (/)
│   └── dashboard/
│       └── page.js          # Protected dashboard (/dashboard)
├── components/
│   ├── Navbar.js            # Top navigation bar
│   ├── AddTodoForm.js       # Controlled form for creating todos
│   ├── TodoList.js          # Firestore listener + CRUD handlers
│   ├── TodoItem.js          # Single todo row
│   └── WeatherWidget.js     # City search + Open-Meteo display
├── context/
│   └── AuthContext.js       # Auth state + gitHubSignIn / firebaseSignOut
├── lib/
│   ├── firebase.js          # Firebase app initialisation (singleton)
│   └── weather.js           # Geocoding + forecast helpers + WMO code map
├── .env.local.example       # Environment variable template
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## Data Model

```
Firestore
└── users (collection)
    └── {uid} (document)
        └── todos (subcollection)
            └── {todoId} (document)
                ├── title      : string        — task text (1–100 chars)
                ├── completed  : boolean       — completion state
                ├── createdAt  : timestamp     — server-set on creation
                └── dueDate    : string | null — "YYYY-MM-DD" or null
```
