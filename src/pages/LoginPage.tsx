import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { mockAuthService } from "@/lib/mockAuthService";
import LanguageSelector from "@/components/LanguageSelector";
import LoadingButton from "@/components/LoadingButton";
import { Phone, Briefcase } from "lucide-react";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSendOTP = async () => {
    if (phone.length < 10) return;
    setLoading(true);
    await mockAuthService.sendOTP(phone);
    setLoading(false);
    setStep("otp");
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 4) return;
    setLoading(true);
    const result = await mockAuthService.verifyOTP(phone, otp);
    login(phone, result.role);
    setLoading(false);
    navigate(`/${result.role}`, { replace: true });
  };

  return (
    <div className="app-shell flex flex-col px-6 py-12">
      <div className="animate-fade-in-up flex flex-col items-center mb-10">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
          <Briefcase className="h-8 w-8 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
        <p className="text-muted-foreground mt-1">Login to your GigMatcher account</p>
      </div>

      <div className="animate-fade-in-up space-y-5" style={{ animationDelay: "150ms" }}>
        {step === "phone" ? (
          <>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Phone Number</label>
              <div className="flex items-center gap-2">
                <span className="flex h-12 items-center rounded-lg border border-border bg-muted px-3 text-sm font-medium text-muted-foreground">
                  +91
                </span>
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 10-digit number"
                    disabled={loading}
                    className="touch-target w-full rounded-lg border border-border bg-card pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            <LoadingButton loading={loading} onClick={handleSendOTP} disabled={phone.length < 10}>
              Send OTP
            </LoadingButton>
          </>
        ) : (
          <>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Enter OTP</label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder={`Enter OTP sent to +91 ${phone}`}
                disabled={loading}
                className="touch-target w-full rounded-lg border border-border bg-card px-4 py-3 text-center text-xl font-bold tracking-[0.5em] text-foreground placeholder:text-sm placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              />
            </div>

            <LoadingButton loading={loading} onClick={handleVerifyOTP} disabled={otp.length < 4}>
              Verify & Login
            </LoadingButton>

            <button
              onClick={() => { setStep("phone"); setOtp(""); }}
              className="w-full text-center text-sm text-primary font-medium touch-target"
            >
              Change phone number
            </button>
          </>
        )}
      </div>

      <div className="mt-auto pt-10 flex flex-col items-center gap-3 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
        <LanguageSelector />
        <Link to="/register" className="text-sm font-medium text-primary underline underline-offset-4 touch-target">
          New user? Register
        </Link>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <button className="underline touch-target">Terms of Service</button>
          <span>·</span>
          <button className="underline touch-target">Privacy Policy</button>
        </div>
      </div>
    </div>
  );
}
