export function isProduction() {
  return process.env.NODE_ENV === "production";
}

export function requiredEnv(name: string, devFallback?: string) {
  const value = process.env[name];
  if (value) return value;

  if (!isProduction() && devFallback) {
    return devFallback;
  }

  throw new Error(`${name} is not configured`);
}

export function publicAppUrl() {
  return requiredEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000").replace(/\/+$/, "");
}
