"use client";

import { Session } from "next-auth";
import { signIn, signOut } from "next-auth/react";

export default function HeaderAuth({ session }: { session: Session|null }) {
  if (!session?.user) {
    return (
      <button
        onClick={() => signIn("google")}
        className="px-3 py-1 bg-white text-slate-800 rounded font-semibold"
      >
        Login
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-white font-medium">{session.user.email}</span>
      <button
        onClick={() => signOut()}
        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded"
      >
        Logout
      </button>
    </div>
  );
}
