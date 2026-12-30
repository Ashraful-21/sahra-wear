"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { isStaffRole } from "@/lib/permissions";
import { useRouter } from "@/i18n/navigation";

type AuthMode = "phone" | "email";

export function SignInCard() {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [mode, setMode] = useState<AuthMode>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSendOtp(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await authClient.phoneNumber.sendOtp({
        phoneNumber: phone.trim(),
      });
      if (res.error) {
        setError(res.error.message ?? t("errorGeneric"));
      } else {
        setOtpSent(true);
        setMessage(t("otpSent"));
      }
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.phoneNumber.verify({
        phoneNumber: phone.trim(),
        code: otp.trim(),
      });
      if (res.error) {
        setError(res.error.message ?? t("errorGeneric"));
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailSignIn(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (res.error) {
        setError(res.error.message ?? t("errorGeneric"));
      } else {
        const userRole = (res.data?.user as { role?: string } | undefined)?.role;
        if (nextPath && nextPath.startsWith("/")) {
          window.location.href = nextPath;
        } else if (isStaffRole(userRole)) {
          window.location.href = "/admin";
        } else {
          router.push("/account");
          router.refresh();
        }
      }
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSocial(provider: "google" | "apple") {
    setError(null);
    await authClient.signIn.social({
      provider,
      callbackURL: "/",
    });
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-sm border border-border bg-white/80 p-6 sm:p-8">
      <h1 className="font-serif text-3xl font-medium text-espresso">
        {t("title")}
      </h1>
      <p className="mt-2 text-sm text-espresso-soft">{t("subtitle")}</p>

      <div className="mt-6 grid grid-cols-2 rounded-sm border border-border bg-sand-light p-1">
        <button
          type="button"
          onClick={() => {
            setMode("phone");
            setError(null);
          }}
          className={`rounded-sm py-2 text-xs font-semibold tracking-wide transition-colors ${
            mode === "phone"
              ? "bg-warm-white text-espresso shadow-sm"
              : "text-espresso-soft hover:text-espresso"
          }`}
        >
          {t("phoneTab")}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("email");
            setError(null);
          }}
          className={`rounded-sm py-2 text-xs font-semibold tracking-wide transition-colors ${
            mode === "email"
              ? "bg-warm-white text-espresso shadow-sm"
              : "text-espresso-soft hover:text-espresso"
          }`}
        >
          {t("emailTab")}
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-xs text-espresso"
        >
          {error}
        </p>
      ) : null}

      {message ? (
        <p className="mt-4 rounded-sm border border-border bg-sand-light px-3 py-2 text-xs text-espresso">
          {message}
        </p>
      ) : null}

      {mode === "phone" ? (
        <form
          onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
          className="mt-5 space-y-4"
        >
          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-medium text-espresso"
            >
              {t("phoneLabel")}
            </label>
            <input
              id="phone"
              type="tel"
              required
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phonePlaceholder")}
              className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
            />
          </div>

          {otpSent ? (
            <div>
              <label
                htmlFor="otp"
                className="block text-xs font-medium text-espresso"
              >
                {t("otpLabel")}
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                required
                dir="ltr"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder={t("otpPlaceholder")}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
              />
            </div>
          ) : null}

          <Button type="submit" disabled={loading} className="w-full">
            {otpSent ? t("verifyOtp") : t("sendOtp")}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleEmailSignIn} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-espresso"
            >
              {t("emailLabel")}
            </label>
            <input
              id="email"
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-espresso"
            >
              {t("passwordLabel")}
            </label>
            <input
              id="password"
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm text-espresso focus:border-terracotta focus:outline-none"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {t("signInEmail")}
          </Button>
        </form>
      )}

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>{t("orContinueWith")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="space-y-2.5">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => handleSocial("google")}
        >
          {t("google")}
        </Button>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => handleSocial("apple")}
        >
          {t("apple")}
        </Button>
      </div>
    </div>
  );
}
