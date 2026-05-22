export function uuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // fallback
  return `t_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

