import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { mockAuthService } from "@/lib/mockAuthService";
import LoadingButton from "@/components/LoadingButton";
import { ArrowLeft } from "lucide-react";

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();

  const phone: string = location.state?.phone || "";
  const fromRegister: boolean = location.state?.fromRegister || false;
  const registerData = location.state?.registerData;

  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!phone) {
      navigate("/login", { replace: true });
    }
  }, [phone, navigate]);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer((p) => p - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < 6) return;
    setLoading(true);
    if (fromRegister && registerData) {
      const result = await mockAuthService.register(registerData);
      register({ ...registerData, role: result.role });
      setLoading(false);
      navigate(`/${result.role}`, { replace: true });
    } else {
      const result = await mockAuthService.verifyOTP(phone, code);
      login(phone, result.role);
      setLoading(false);
      navigate(`/${result.role}`, { replace: true });
    }
  };

  const handleResend = async () => {
    setResendTimer(30);
    await mockAuthService.sendOTP(phone);
  };

  const maskedPhone = phone ? `••••••${phone.slice(-4)}` : "";

  return (
    <div className="app-shell flex flex-col px-6 py-12">
      <div className="animate-fade-in-up flex flex-col items-center mb-10">
        <h1 className="text-2xl font-bold text-foreground">Verify OTP</h1>
        <p className="text-muted-foreground mt-1">OTP sent to {maskedPhone}</p>
      </div>

      <div className="animate-fade-in-up space-y-6" style={{ animationDelay: "150ms" }}>
        <div className="flex justify-center gap-2">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="tel"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              disabled={loading}
              className="h-14 w-11 rounded-lg border border-border bg-card text-center text-xl font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            />
          ))}
        </div>

        <LoadingButton loading={loading} onClick={handleVerify} disabled={otp.join("").length < 6}>
          Verify
        </LoadingButton>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handleResend}
            disabled={resendTimer > 0}
            className="text-sm font-medium text-primary disabled:text-muted-foreground touch-target"
          >
            {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm font-medium text-muted-foreground touch-target"
          >
            <ArrowLeft className="h-4 w-4" /> Change phone number
          </button>
        </div>
      </div>
    </div>
  );
}
