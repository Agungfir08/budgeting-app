"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { AuthCardShell } from "@/features/auth/auth-card-shell";
import { createAuthNavigate } from "@/features/auth/auth-navigation";
import {
  formatAuthError,
  getAuthErrorCode,
} from "@/features/auth/auth-errors";
import { FormField, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function splitFullName(fullName: string): {
  firstName?: string;
  lastName?: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return {};
  const [firstName, ...rest] = parts;
  return {
    firstName,
    lastName: rest.length > 0 ? rest.join(" ") : undefined,
  };
}

export function RegisterForm() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const isSubmitting = fetchStatus === "fetching";
  const needsEmailVerification =
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0;

  const finalizeSignUp = async () => {
    try {
      const { error } = await signUp.finalize({
        navigate: createAuthNavigate(router, "/home"),
      });
      if (error) {
        setLocalError(formatAuthError(error));
      }
    } catch (err) {
      setLocalError(formatAuthError(err));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) return;

    const { firstName, lastName } = splitFullName(fullName);

    try {
      const { error } = await signUp.password({
        emailAddress: trimmedEmail,
        password,
        firstName,
        lastName,
      });

      if (error) {
        const code = getAuthErrorCode(error);
        if (
          code === "protect_check_execution_failed" ||
          code === "protect_check_script_load_failed" ||
          code === "protect_check_aborted"
        ) {
          await signUp.reset();
          setLocalError(formatAuthError(error));
        } else if (
          !errors?.fields?.emailAddress &&
          !errors?.fields?.password &&
          !errors?.fields?.firstName &&
          !errors?.fields?.lastName
        ) {
          setLocalError(formatAuthError(error));
        }
        return;
      }

      if (signUp.status === "complete") {
        await finalizeSignUp();
        return;
      }

      if (
        signUp.status === "missing_requirements" &&
        signUp.unverifiedFields.includes("email_address")
      ) {
        const { error: sendError } = await signUp.verifications.sendEmailCode();
        if (sendError) {
          setLocalError(formatAuthError(sendError));
        }
      }
    } catch (err) {
      const code = getAuthErrorCode(err);
      if (
        code === "protect_check_execution_failed" ||
        code === "protect_check_script_load_failed" ||
        code === "protect_check_aborted"
      ) {
        await signUp.reset().catch(() => undefined);
      }
      setLocalError(formatAuthError(err));
    }
  };

  const handleVerifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    const trimmedCode = code.trim();
    if (!trimmedCode) return;

    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: trimmedCode,
      });

      if (error) {
        if (!errors?.fields?.code) {
          setLocalError(formatAuthError(error));
        }
        return;
      }

      if (signUp.status === "complete") {
        await finalizeSignUp();
      }
    } catch (err) {
      setLocalError(formatAuthError(err));
    }
  };

  const handleResendCode = async () => {
    setLocalError(null);
    try {
      const { error } = await signUp.verifications.sendEmailCode();
      if (error) {
        setLocalError(formatAuthError(error));
      }
    } catch (err) {
      setLocalError(formatAuthError(err));
    }
  };

  const handleReset = async () => {
    setLocalError(null);
    setCode("");
    await signUp.reset();
  };

  const globalErrorMessage =
    localError ||
    (errors?.global?.[0] ? formatAuthError(errors.global[0]) : null);

  const nameError =
    errors?.fields?.firstName?.longMessage ||
    errors?.fields?.firstName?.message ||
    errors?.fields?.lastName?.longMessage ||
    errors?.fields?.lastName?.message ||
    null;
  const emailError =
    errors?.fields?.emailAddress?.longMessage ||
    errors?.fields?.emailAddress?.message ||
    null;
  const passwordError =
    errors?.fields?.password?.longMessage ||
    errors?.fields?.password?.message ||
    null;
  const codeError =
    errors?.fields?.code?.longMessage || errors?.fields?.code?.message || null;

  if (needsEmailVerification) {
    return (
      <AuthCardShell
        mode="register"
        title="Verify your email"
        description={`We sent a verification code to ${email || signUp.emailAddress || "your email"}.`}
        footer={
          <button
            type="button"
            onClick={handleReset}
            className="font-semibold text-emerald-brand hover:underline cursor-pointer"
          >
            Use a different email
          </button>
        }
      >
        <form onSubmit={handleVerifyCode} className="space-y-4">
          {globalErrorMessage ? (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-lg border border-crimson/20 bg-crimson-soft px-3 py-2 text-[13px] text-crimson"
            >
              {globalErrorMessage}
            </div>
          ) : null}

          <FormField id="register-verification-code" label="Verification code">
            <Input
              id="register-verification-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Enter 6-digit code…"
              className="tabular-nums"
              required
            />
            {codeError ? (
              <p role="alert" className="mt-1 text-[12px] text-crimson">
                {codeError}
              </p>
            ) : null}
          </FormField>

          <div className="pt-1 space-y-2.5">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isSubmitting}
            >
              {isSubmitting ? "Verifying…" : "Verify email"}
            </Button>

            <button
              type="button"
              onClick={handleResendCode}
              disabled={isSubmitting}
              className="w-full py-1 text-center text-[13px] font-medium text-ink-muted hover:text-ink disabled:opacity-50 cursor-pointer"
            >
              Resend code
            </button>
          </div>
        </form>
      </AuthCardShell>
    );
  }

  return (
    <AuthCardShell
      mode="register"
      title="Create your ledger"
      description="Set up your personal account to track income and monthly budgets."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-emerald-brand hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {globalErrorMessage ? (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-lg border border-crimson/20 bg-crimson-soft px-3 py-2 text-[13px] text-crimson"
          >
            {globalErrorMessage}
          </div>
        ) : null}

        <FormField id="register-name" label="Full name">
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Alex Morgan"
            required
          />
          {nameError ? (
            <p role="alert" className="mt-1 text-[12px] text-crimson">
              {nameError}
            </p>
          ) : null}
        </FormField>

        <FormField id="register-email" label="Email address">
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="alex@example.com"
            required
          />
          {emailError ? (
            <p role="alert" className="mt-1 text-[12px] text-crimson">
              {emailError}
            </p>
          ) : null}
        </FormField>

        <FormField id="register-password" label="Password">
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a password…"
            required
          />
          {passwordError ? (
            <p role="alert" className="mt-1 text-[12px] text-crimson">
              {passwordError}
            </p>
          ) : null}
        </FormField>

        <div id="clerk-captcha" />

        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating account…" : "Register"}
          </Button>
        </div>
      </form>
    </AuthCardShell>
  );
}
