"use client";

import { KeyArt } from "@/components/illustrations/auth-art";
import { ChangePassword } from "@/components/account/account-settings";
import { Reveal } from "@/components/motion/motion-primitives";
import { Logo } from "@/components/shared/logo";

export const PasswordGate = function () {
  return (
    <main className="bg-page grid min-h-dvh place-items-center px-4 py-10">
      <Reveal className="grid w-full max-w-lg gap-5 rounded-2xl border bg-white p-6 sm:p-8">
        <Logo href="/admin" />
        <KeyArt className="size-20" />
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Choose your own password</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            You signed in with a temporary password. Set one only you know before you open the console. Enter the
            temporary one as your current password.
          </p>
        </div>
        <ChangePassword />
      </Reveal>
    </main>
  );
};
