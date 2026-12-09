import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "ShareE",
  description:
    "Share your auto-rickshaw ride, find a buddy on the same route, and split the fare.",
  icons: {
    icon: "/logo.jpg",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#123B2D",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-page-bg text-ink antialiased min-h-screen">
        <AuthProvider>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3500,
              style: {
                borderRadius: "16px",
                background: "#123B2D",
                color: "#FAF7EE",
                fontSize: "14px",
                fontWeight: "500",
                padding: "12px 16px",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
