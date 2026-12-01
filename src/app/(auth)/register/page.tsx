import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
  title: "Register — Brim",
};

export default async function RegisterPage() {
  const { isAuthenticated } = await auth();
  if (isAuthenticated) {
    redirect("/home");
  }

  return <RegisterForm />;
}
