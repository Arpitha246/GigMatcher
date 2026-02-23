import { UserRole } from "./types";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockAuthService = {
  async sendOTP(phone: string): Promise<{ success: boolean }> {
    await delay(1500);
    return { success: true };
  },

  async verifyOTP(
    phone: string,
    _otp: string
  ): Promise<{ success: boolean; role: UserRole }> {
    await delay(1500);
    const role: UserRole = phone === "9999999999" ? "worker" : "customer";
    return { success: true, role };
  },

  async register(data: {
    name: string;
    phone: string;
    role: UserRole;
    language: string;
  }): Promise<{ success: boolean; role: UserRole }> {
    await delay(1500);
    return { success: true, role: data.role };
  },
};
