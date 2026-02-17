'use client'
import { signIn, useSession } from "next-auth/react";
import UserMenu from "../menu/UserMenu";

export default function SignIn() {
  const { data: session } = useSession();

  if (!session) {
    return (
      <button
        onClick={() => signIn("spotify")}
        className="px-4 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-all hover:scale-105 cursor-pointer"
      >
        Sign In
      </button>
    );
  }

  return (
    <UserMenu session={session}/>
  )
}
