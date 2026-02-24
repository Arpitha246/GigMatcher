import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/shared";
import LoadingButton from "@/components/LoadingButton";
import StatusChip from "@/components/shared/StatusChip";
import { ArrowLeft, Camera, LogOut, Shield, Settings } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const LANGUAGE_OPTIONS = ["English", "Hindi", "Tamil", "Telugu", "Marathi", "Kannada", "Bengali"];

export default function SharedProfile() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "Rajesh Kumar");
  const [languages, setLanguages] = useState<string[]>(["English", "Hindi"]);
  const [saving, setSaving] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const toggleLang = (lang: string) => {
    setLanguages((p) => (p.includes(lang) ? p.filter((l) => l !== lang) : [...p, lang]));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSaving(false);
    toast({ title: "Profile updated ✓" });
  };

  const handleLogout = () => {
    logout();
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  const handlePhotoUpload = () => {
    // Mock file selection
    setPhotoPreview("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' fill='%232563EB'%3E%3Crect width='96' height='96' rx='48' fill='%23e2e8f0'/%3E%3C/svg%3E");
    toast({ title: "Photo uploaded", description: "Preview updated." });
  };

  return (
    <div className="app-shell min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card px-4 py-3">
        <button onClick={() => navigate(-1)} className="touch-target rounded-full p-2 hover:bg-muted transition-default">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-foreground">Profile</h1>
      </header>

      <div className="px-4 py-5 space-y-6 pb-24">
        {/* Photo */}
        <div className="flex justify-center">
          <button onClick={handlePhotoUpload} className="relative h-24 w-24 rounded-full border-2 border-dashed border-primary bg-muted flex items-center justify-center overflow-hidden">
            {photoPreview ? (
              <img src={photoPreview} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <Camera className="h-7 w-7 text-primary" />
            )}
            <div className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-primary flex items-center justify-center border-2 border-card">
              <Camera className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
          </button>
        </div>

        {/* Role badge */}
        <div className="flex justify-center">
          <StatusChip status={role === "worker" ? "active" : "paid"} size="md" className="capitalize" />
          <span className="ml-2 text-sm font-semibold text-foreground capitalize">{role}</span>
        </div>

        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-foreground">Full Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-foreground">Phone Number</label>
          <Input value={`+91 ${user?.phone || "9876543210"}`} readOnly className="bg-muted" />
          <p className="text-xs text-muted-foreground">Contact support to change your phone number.</p>
        </div>

        {/* Languages */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">Languages Spoken</label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((lang) => (
              <button
                key={lang}
                onClick={() => toggleLang(lang)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-default ${
                  languages.includes(lang) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Notification settings shortcut */}
        <button
          onClick={() => navigate("/settings")}
          className="touch-target w-full flex items-center gap-3 p-4 rounded-xl bg-card border border-border"
        >
          <Settings className="h-5 w-5 text-primary" />
          <span className="text-sm font-semibold text-foreground">Notification Settings</span>
        </button>

        {/* Account security */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-5 w-5 text-accent" />
            <span className="text-sm font-bold text-foreground">Account Security</span>
          </div>
          <p className="text-xs text-muted-foreground">Active sessions: 1 device</p>
        </div>

        {/* Save */}
        <LoadingButton loading={saving} onClick={handleSave}>Save Profile</LoadingButton>

        {/* Logout */}
        <button
          onClick={() => setShowLogout(true)}
          className="touch-target w-full flex items-center justify-center gap-2 rounded-lg border-2 border-destructive py-3.5 text-destructive font-semibold hover:bg-destructive/5 transition-default"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>

      <ConfirmDialog
        isOpen={showLogout}
        title="Log Out?"
        body="You'll need to log in again to access your account."
        confirmLabel="Log Out"
        onConfirm={handleLogout}
        onCancel={() => setShowLogout(false)}
        destructive
      />
    </div>
  );
}
