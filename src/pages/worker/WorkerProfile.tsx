import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import LoadingButton from "@/components/LoadingButton";
import { Camera, X, Plus, MapPin } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const LANGUAGE_OPTIONS = ["English", "Hindi", "Tamil", "Telugu", "Marathi", "Kannada", "Bengali"];

export default function WorkerProfile() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [languages, setLanguages] = useState<string[]>(["English", "Hindi"]);
  const [skills, setSkills] = useState<string[]>(["Electrician", "Plumber"]);
  const [tools, setTools] = useState<string[]>(["Multimeter", "Pipe Wrench", "Screwdriver Set"]);
  const [radius, setRadius] = useState([5]);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [newTool, setNewTool] = useState("");

  const toggleLang = (lang: string) => {
    setLanguages((p) => (p.includes(lang) ? p.filter((l) => l !== lang) : [...p, lang]));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSaving(false);
    toast({ title: "Profile saved ✓", description: "Your changes have been updated" });
  };

  return (
    <div className="px-4 py-5 space-y-6 animate-fade-in pb-24">
      <h2 className="text-xl font-bold text-foreground">Profile</h2>

      {/* Photo */}
      <div className="flex justify-center">
        <button className="relative h-24 w-24 rounded-full border-2 border-dashed border-primary bg-muted flex items-center justify-center overflow-hidden">
          <Camera className="h-7 w-7 text-primary" />
        </button>
      </div>

      {/* Name */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-foreground">Full Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      {/* Phone (read-only) */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-foreground">Phone</label>
        <Input value={`+91 ${user?.phone || "9999999999"}`} readOnly className="bg-muted" />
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
                languages.includes(lang)
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Skills</label>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <span key={s} className="flex items-center gap-1 rounded-full bg-accent/10 text-accent px-3 py-1.5 text-xs font-semibold">
              {s}
              <button onClick={() => setSkills((p) => p.filter((x) => x !== s))}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input placeholder="Add skill..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} />
          <button
            onClick={() => { if (newSkill.trim()) { setSkills((p) => [...p, newSkill.trim()]); setNewSkill(""); } }}
            className="touch-target shrink-0 rounded-lg bg-primary px-4 text-primary-foreground"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Tools */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Tool Inventory</label>
        <div className="flex flex-wrap gap-2">
          {tools.map((t) => (
            <span key={t} className="flex items-center gap-1 rounded-full bg-primary/10 text-primary px-3 py-1.5 text-xs font-semibold">
              {t}
              <button onClick={() => setTools((p) => p.filter((x) => x !== t))}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input placeholder="Add tool..." value={newTool} onChange={(e) => setNewTool(e.target.value)} />
          <button
            onClick={() => { if (newTool.trim()) { setTools((p) => [...p, newTool.trim()]); setNewTool(""); } }}
            className="touch-target shrink-0 rounded-lg bg-primary px-4 text-primary-foreground"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Service Area */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Service Area</label>
        <div className="h-32 rounded-xl bg-muted border border-border flex items-center justify-center">
          <MapPin className="h-8 w-8 text-primary" />
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Radius: {radius[0]} km</span>
          <button className="text-primary font-semibold text-xs">Edit</button>
        </div>
        <Slider min={1} max={20} step={1} value={radius} onValueChange={setRadius} />
      </div>

      {/* Save */}
      <LoadingButton loading={saving} onClick={handleSave}>
        Save Changes
      </LoadingButton>
    </div>
  );
}
