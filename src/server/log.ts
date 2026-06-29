export function reportServerError(message: string, error?: unknown) {
  const detail = error instanceof Error
    ? `${error.name}: ${error.message}${error.stack ? `\n${error.stack}` : ""}`
    : error === undefined
      ? ""
      : JSON.stringify(error);

  process.stderr.write(`[server-error] ${message}${detail ? `: ${detail}` : ""}\n`);
}

export function reportServerWarning(message: string, error?: unknown) {
  if (process.env.NODE_ENV === "production") return;

  const detail = error instanceof Error ? error.message : error === undefined ? "" : String(error);
  process.stderr.write(`[server-warning] ${message}${detail ? `: ${detail}` : ""}\n`);
}