import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans"; // Updated import path
import { GeistMono } from "geist/font/mono"; // Updated import path
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { Toaster } from "@/components/ui/toaster";
import Footer from "@/components/layout/Footer";

const geistSans = GeistSans; // No need for variable option with new Geist versions
const geistMono = GeistMono;

export const metadata: Metadata = {
  title: "BeyondBook",
  description: "Your personal universe of books and reading communities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased flex flex-col min-h-screen">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow container mx-auto px-4 py-8">
            {children}
          </main>
          <Footer />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
