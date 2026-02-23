export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "mr", label: "मराठी" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];
export type UserRole = "worker" | "customer";

export interface User {
  phone: string;
  name?: string;
  role: UserRole;
  language: LanguageCode;
}
