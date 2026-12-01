"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { AuthCardShell } from "@/features/auth/auth-card-shell";
import { createAuthNavigate } from "@/features/auth/auth-navigation";
import {
  formatAuthError,
  getAuthErrorCode,
} from "@/features/auth/auth-errors";
import { FormField, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const isSubmitting = fetchStatus === "fetching";
  const needsEmailVerification =
    signIn.status === "needs_second_factor" ||
    signIn.status === "needs_client_trust";

  const finalizeSignIn = async () => {
    try {
      const { error } = await signIn.finalize({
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

    try {
      const { error } = await signIn.password({
        emailAddress: trimmedEmail,
        password,
      });

      if (error) {
        const code = getAuthErrorCode(error);
        if (
          code === "protect_check_execution_failed" ||
          code === "protect_check_script_load_failed" ||
          code === "protect_check_aborted"
        ) {
          await signIn.reset();
          setLocalError(formatAuthError(error));
        } else if (!errors?.fields?.identifier && !errors?.fields?.password) {
          setLocalError(formatAuthError(error));
        }
        return;
      }

      if (signIn.status === "complete") {
        await finalizeSignIn();
        return;
      }

      if (
        signIn.status === "needs_client_trust" ||
        signIn.status === "needs_second_factor"
      ) {
        const { error: sendError } = await signIn.mfa.sendEmailCode();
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
        await signIn.reset().catch(() => undefined);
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
      const { error } = await signIn.mfa.verifyEmailCode({ code: trimmedCode });
      if (error) {
        if (!errors?.fields?.code) {
          setLocalError(formatAuthError(error));
        }
        return;
      }

      if (signIn.status === "complete") {
        await finalizeSignIn();
      }
    } catch (err) {
      setLocalError(formatAuthError(err));
    }
  };

  const handleResendCode = async () => {
    setLocalError(null);
    try {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) {
        setLocalError(formatAuthError(error));
      }
    } catch (err) {
      setLocalError(formatAuthError(err));
    }
  };

  const handleBackToCredentials = async () => {
    setLocalError(null);
    setCode("");
    await signIn.reset();
  };

  const globalErrorMessage =
    localError ||
    (errors?.global?.[0] ? formatAuthError(errors.global[0]) : null);

  const emailError =
    errors?.fields?.identifier?.longMessage ||
    errors?.fields?.identifier?.message ||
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
        mode="login"
        title="Verify your sign-in"
        description={`Enter the verification code sent to ${email || "your email"}.`}
        footer={
          <button
            type="button"
            onClick={handleBackToCredentials}
            className="font-semibold text-emerald-brand hover:underline cursor-pointer"
          >
            Back to sign in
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

          <FormField id="login-verification-code" label="Verification code">
            <Input
              id="login-verification-code"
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
              {isSubmitting ? "Verifying…" : "Verify and sign in"}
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
      mode="login"
      title="Welcome back"
      description="Enter your account details to open your ledger."
      footer={
        <p>
          New to Brim?{" "}
          <Link
            href="/register"
            className="font-semibold text-emerald-brand hover:underline"
          >
            Register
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

        <FormField id="login-email" label="Email address">
          <Input
            id="login-email"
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

        <FormField id="login-password" label="Password">
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password…"
            required
          />
          {passwordError ? (
            <p role="alert" className="mt-1 text-[12px] text-crimson">
              {passwordError}
            </p>
          ) : null}
        </FormField>

        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </div>
      </form>
    </AuthCardShell>
  );
}
