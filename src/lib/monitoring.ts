/**
 * Lightweight error monitoring hook.
 * Replace the console log with `@sentry/nextjs` `Sentry.captureException` once
 * SENTRY_DSN is provisioned for production.
 */
export function captureError(
  error: unknown,
  context?: Record<string, unknown>,
): void {
  const payload = {
    message: error instanceof Error ? error.message : String(error),
    context,
    timestamp: new Date().toISOString(),
  };

  if (process.env.NODE_ENV === "production") {
    console.error("[Sahra Wear Monitoring]", JSON.stringify(payload));
  } else {
    console.error("[Sahra Wear Monitoring][dev]", payload);
  }
}
