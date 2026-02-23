import { useLiveLocation } from "@/hooks/useJobLifecycle";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Navigation } from "lucide-react";

interface LiveLocationMapProps {
  jobId: string;
  isTracking: boolean;
  address?: string;
}

export default function LiveLocationMap({ jobId, isTracking, address }: LiveLocationMapProps) {
  const { data, isLoading } = useLiveLocation(jobId, isTracking);

  if (!isTracking) return null;

  if (isLoading) {
    return <Skeleton className="h-[200px] w-full rounded-xl" />;
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-bold text-foreground">Live Location</h4>
      <div className="relative h-[200px] rounded-xl bg-muted border border-border overflow-hidden">
        {/* Grid pattern to simulate map */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "linear-gradient(hsl(var(--border)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }} />

        {/* Worker dot (pulsing blue) */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <div className="h-4 w-4 rounded-full bg-primary animate-pulse" />
            <div className="absolute inset-0 h-4 w-4 rounded-full bg-primary/30 animate-ping" />
          </div>
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-card rounded-md px-2 py-0.5 text-[10px] font-semibold text-primary shadow-sm border border-border">
            Worker
          </span>
        </div>

        {/* Customer pin (static red) */}
        <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2">
          <MapPin className="h-6 w-6 text-destructive fill-destructive/20" />
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-card rounded-md px-2 py-0.5 text-[10px] font-semibold text-foreground shadow-sm border border-border">
            📍 Job
          </span>
        </div>

        {/* Distance line (dashed) */}
        <div className="absolute top-1/3 left-1/2 w-0.5 border-l-2 border-dashed border-primary/30" style={{ height: "calc(75% - 33%)" }} />

        {/* Address */}
        {address && (
          <span className="absolute bottom-2 left-2 bg-card rounded-lg px-2.5 py-1 text-[10px] font-medium text-foreground shadow-sm border border-border max-w-[60%] truncate">
            📍 {address}
          </span>
        )}
      </div>

      {/* Distance info */}
      {data && (
        <div className="rounded-xl bg-accent/5 border border-accent/20 p-3.5 flex items-center gap-3">
          <div className="relative">
            <div className="h-3.5 w-3.5 rounded-full bg-accent" />
            <div className="absolute inset-0 h-3.5 w-3.5 rounded-full bg-accent/40 animate-ping" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            Worker is <span className="text-accent">{data.distance}</span> away
          </p>
        </div>
      )}

      <button className="touch-target w-full flex items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-semibold text-primary transition-default hover:bg-primary/5">
        <Navigation className="h-4 w-4" /> Get Directions
      </button>
    </div>
  );
}
