import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function sha1(value: string): Promise<string> {
  const buffer = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-1", buffer);
  const hashArray = Array.from(new Uint8Array(hash));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export async function getPwnedCount(password: string): Promise<number> {
  if (!password) return 0;

  try {
    const hashed = await sha1(password);
    const prefix = hashed.slice(0, 5);
    const suffix = hashed.slice(5);
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);

    if (!response.ok) {
      console.error('HIBP lookup failed:', response.statusText);
      return 0;
    }

    const body = await response.text();
    const match = body
      .split(/\r?\n/)
      .find((line) => line.toUpperCase().startsWith(suffix));

    if (!match) return 0;

    const [, countString] = match.split(":");
    return parseInt(countString.trim(), 10) || 0;
  } catch (error) {
    console.error('Erreur vérification mot de passe compromis:', error);
    return 0;
  }
}
