"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/Button";
import { adminLoginAction } from "@/server/actions/auth";

export function AdminLoginForm() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const res = await adminLoginAction(formData);
          if (res?.ok === false) setError(res.error);
        });
      }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label className="text-xs font-semibold tracking-[0.14em] text-white/60">
          Email or username
        </label>
        <input
          name="identifier"
          type="text"
          autoComplete="username"
          required
          className="h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-sm text-white outline-none ring-0 placeholder:text-white/30 focus:border-white/20 focus:bg-black/55"
          placeholder="admin@driftxindia.com or admin"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold tracking-[0.14em] text-white/60">
          Password
        </label>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-sm text-white outline-none ring-0 placeholder:text-white/30 focus:border-white/20 focus:bg-black/55"
          placeholder="************"
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-[rgba(255,59,107,0.22)] bg-[rgba(255,59,107,0.06)] px-4 py-3 text-sm text-[rgba(255,170,188,0.95)]">
          {error}
        </div>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={pending}
      >
        {pending ? "Authenticating..." : "Enter Dashboard"}
      </Button>
    </form>
  );
}

