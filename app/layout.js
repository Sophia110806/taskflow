// app/layout.js
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "TaskFlow — Daily Planning",
  description: "A personal productivity app with todos and live weather.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
