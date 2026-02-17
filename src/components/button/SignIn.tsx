'use client'
import { signIn, useSession } from "next-auth/react";
import UserMenu from "../menu/UserMenu";

export default function SignIn() {
  const { data: session } = useSession();

  if (!session) {
    return (
      <div className="flex flex-wrap justify-center items-center gap-2 p-[0px_12px] rounded-[23px] bg-black text-[13px] leading-[32px] cursor-pointer">
        <a onClick={() => signIn("spotify")}>Sign In</a>
      </div>
    );
  }

  return (
    <UserMenu session={session}/>
  )
}
