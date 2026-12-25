const BANGLA_DIGITS: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

const SQLI_PATTERNS = [
  /['")\s]+(?:or|and)\s+(?:['"]?\d+['"]?\s*=\s*['"]?\d+['"]?|['"][^'"]*['"]\s*=\s*['"][^'"]*['"]|true\b)/i,
  /['"]\s*(?:or|and)\s+['"\d(]/i,
  /\bunion\s+(?:all\s+)?select\b/i,
  /;\s*(?:select|drop|delete|insert|update|alter|truncate|create|replace|exec|execute|declare|shutdown|grant|revoke)\b/i,
  /\/\*[\s\S]*?\*\/|'\s*--|'\s*#/,
  /\b(?:sleep|benchmark|pg_sleep|load_file)\s*\(|\bwaitfor\s+delay\b|\binformation_schema\b|\binto\s+(?:out|dump)file\b/i,
];

function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => BANGLA_DIGITS[d] ?? d);
}

export function sanitizeText(value: string, max = 500): string {
  return String(value ?? "")
    .replace(/\0/g, "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, max);
}

export function hasSqlInjectionPattern(value: string, strictIdentifier = false): boolean {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return false;
  if (strictIdentifier && /['"`;<>\\]|--|\/\*|\*\//.test(trimmed)) return true;
  return SQLI_PATTERNS.some((p) => p.test(trimmed));
}

export function sanitizeEmailInput(raw: string): string | null {
  const input = String(raw ?? "").replace(/\0/g, "").trim();
  if (!input || input.length > 191 || hasSqlInjectionPattern(input, true)) return null;
  const clean = sanitizeText(input, 191).toLowerCase();
  if (!/^[^\s@'"`;<>\\]+@[^\s@'"`;<>\\]+\.[^\s@'"`;<>\\]+$/.test(clean)) return null;
  return clean;
}

export function sanitizeBdPhoneInput(raw: string): string | null {
  const input = String(raw ?? "").replace(/\0/g, "").trim();
  if (!input || hasSqlInjectionPattern(input, true)) return null;
  const digits = toAsciiDigits(sanitizeText(input, 20)).replace(/[\s()-]+/g, "");
  const normalized = digits.startsWith("+88")
    ? digits.slice(3)
    : digits.startsWith("88") && digits.length === 13
      ? digits.slice(2)
      : digits;
  if (!/^01[3-9]\d{8}$/.test(normalized)) return null;
  return normalized;
}

export function sanitizeOtpInput(raw: string): string | null {
  const input = String(raw ?? "").replace(/\0/g, "").trim();
  if (!input || hasSqlInjectionPattern(input, true)) return null;
  const digits = toAsciiDigits(sanitizeText(input, 10)).replace(/\D+/g, "");
  if (!/^\d{4,6}$/.test(digits)) return null;
  return digits;
}

export function sanitizeSafeField(raw: string | null | undefined, max = 500): string | null {
  if (raw == null) return null;
  const rawStr = String(raw);
  if (hasSqlInjectionPattern(rawStr, false)) {
    throw new Error("Invalid characters detected in input.");
  }
  const clean = sanitizeText(rawStr, max);
  return clean || null;
}
