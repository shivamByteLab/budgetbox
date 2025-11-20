"use client";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter()
  const { data: session } = useSession();

  if (session?.user) {
    return (
      <div className="p-6">
        <div className="mb-4">Signed in as <strong>{session.user.email}</strong></div>
        <button onClick={() => signOut()} className="px-4 py-2 bg-red-600 text-white rounded">Sign out</button>
      </div>
    );
  }
  if(session)router.push("/")
  return (
    <div className="p-6 flex flex-col justify-center items-center">
      <h1 className="text-2xl font-bold mb-4">Sign in</h1>
      <div className="space-y-3">
        <button onClick={() => signIn("google")} className="px-4 py-3 bg-blue-600 text-white rounded cursor-pointer">Continue with Google</button>
      </div>
    </div>
  );
}
