import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — Brim",
};

export default async function LoginPage() {
  const { isAuthenticated } = await auth();
  if (isAuthenticated) {
    redirect("/home");
  }

  return <LoginForm />;
}
