interface ClerkLikeError {
  code?: string;
  message?: string;
  longMessage?: string;
  errors?: Array<{
    code?: string;
    message?: string;
    longMessage?: string;
  }>;
}

function isClerkLikeError(value: unknown): value is ClerkLikeError {
  return typeof value === "object" && value !== null;
}

export function getAuthErrorCode(err: unknown): string | undefined {
  if (!isClerkLikeError(err)) return undefined;
  if (typeof err.code === "string") return err.code;
  if (Array.isArray(err.errors) && typeof err.errors[0]?.code === "string") {
    return err.errors[0].code;
  }
  return undefined;
}

export function formatAuthError(err: unknown): string {
  const code = getAuthErrorCode(err);

  if (
    code === "protect_check_execution_failed" ||
    code === "protect_check_script_load_failed"
  ) {
    return "Security verification (Cloudflare Turnstile) could not run in this browser. Make sure you are on http://localhost:3000, disable ad-blockers or strict tracking prevention, and try again.";
  }

  if (code === "protect_check_aborted") {
    return "Security verification was cancelled. Please try again.";
  }

  if (isClerkLikeError(err)) {
    const firstNested = Array.isArray(err.errors) ? err.errors[0] : undefined;
    if (firstNested?.longMessage) return firstNested.longMessage;
    if (firstNested?.message) return firstNested.message;
    if (err.longMessage) return err.longMessage;
    if (err.message) return err.message;
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return "Something went wrong. Please try again.";
}
