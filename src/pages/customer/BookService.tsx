import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import LoadingButton from "@/components/LoadingButton";
import { SERVICE_CATEGORIES, TOOLS_BY_SERVICE, PRICE_ESTIMATES } from "@/hooks/useCustomerApi";
import { MapPin, Info } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const TIME_SLOTS = ["Morning", "Afternoon", "Evening", "Urgent"];

export default function BookService() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get("category") || "";

  const [category, setCategory] = useState(preselected);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [urgency, setUrgency] = useState<"normal" | "urgent">("normal");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const tools = category ? TOOLS_BY_SERVICE[category] || [] : [];
  const estimate = category ? PRICE_ESTIMATES[category] : null;

  useEffect(() => {
    if (category && tools.length > 0) {
      setSelectedTools(tools);
    }
  }, [category]);

  const handleLocate = () => {
    setLocation("Indore, Madhya Pradesh");
    toast({ title: "Location detected", description: "📍 Indore, MP" });
  };

  const handleSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setLoading(false);
    navigate("/customer/worker-selection");
  };

  const canSubmit = category && (location || manualAddress) && date && timeSlot;

  return (
    <div className="px-4 py-5 space-y-6 animate-fade-in pb-6">
      <h2 className="text-xl font-bold text-foreground">Book a Service</h2>

      {/* Category Grid */}
      <div>
        <label className="text-sm font-semibold text-foreground mb-2 block">Service Type</label>
        <div className="grid grid-cols-3 gap-2.5">
          {SERVICE_CATEGORIES.map((svc) => (
            <button
              key={svc.id}
              onClick={() => setCategory(svc.id)}
              className={`touch-target rounded-xl border-2 p-3 flex flex-col items-center gap-1.5 transition-default ${
                category === svc.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <span className="text-2xl">{svc.icon}</span>
              <span className="text-xs font-semibold text-foreground">{svc.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-foreground">Describe Your Issue</label>
        <Textarea
          placeholder="Describe your issue in detail..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      {/* Location */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Location</label>
        <LoadingButton variant="outline" onClick={handleLocate}>
          <MapPin className="h-4 w-4" /> {location || "Use GPS Location"}
        </LoadingButton>
        <Input
          placeholder="Or enter address manually"
          value={manualAddress}
          onChange={(e) => setManualAddress(e.target.value)}
        />
      </div>

      {/* Date & Time */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Date & Time</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="touch-target w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground"
        />
        <div className="flex gap-2 flex-wrap">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              onClick={() => {
                setTimeSlot(slot);
                if (slot === "Urgent") setUrgency("urgent");
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-default ${
                timeSlot === slot
                  ? slot === "Urgent"
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {/* Urgency */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-foreground">Urgency</label>
        <div className="flex gap-2">
          {(["normal", "urgent"] as const).map((u) => (
            <button
              key={u}
              onClick={() => setUrgency(u)}
              className={`flex-1 touch-target rounded-lg py-2.5 text-sm font-semibold capitalize transition-default ${
                urgency === u
                  ? u === "urgent"
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Tools checklist */}
      {tools.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground">Required Tools</label>
          <div className="space-y-2">
            {tools.map((tool) => (
              <label
                key={tool}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 cursor-pointer"
              >
                <Checkbox
                  checked={selectedTools.includes(tool)}
                  onCheckedChange={(checked) =>
                    setSelectedTools((p) =>
                      checked ? [...p, tool] : p.filter((t) => t !== tool)
                    )
                  }
                />
                <span className="text-sm text-foreground">{tool}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Estimate */}
      {estimate && (
        <div className="rounded-xl bg-muted border border-border p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">Estimated Price</p>
            <p className="text-lg font-bold text-foreground">{estimate}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Final price set by worker after assessment</p>
          </div>
        </div>
      )}

      {/* Submit */}
      <LoadingButton loading={loading} disabled={!canSubmit} onClick={handleSubmit}>
        Find Available Workers
      </LoadingButton>
    </div>
  );
}
