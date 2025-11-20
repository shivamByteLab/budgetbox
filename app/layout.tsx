import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import NextAuthProvider from "./provider/SessionProvider";

export const metadata: Metadata = {
  title: "Budget Box",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`bg-slate-50 min-h-screen`}
      >
        <NextAuthProvider>
         <Header />
        <main className="max-w-5xl mx-auto p-4">{children}</main>
        </NextAuthProvider>
      </body>
    </html>
  );
}
