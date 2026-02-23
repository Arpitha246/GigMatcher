import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useJobDetail, useUpdateJobStatus, type Job } from "@/hooks/useWorkerApi";
import { Skeleton } from "@/components/ui/skeleton";
import LoadingButton from "@/components/LoadingButton";
import {
  Star, Phone, MapPin, Check, X, MessageCircle, Navigation, ChevronLeft,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function WorkerJobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: job, isLoading } = useJobDetail(id || "");
  const updateStatus = useUpdateJobStatus();
  const [countdown, setCountdown] = useState(60);
  const [localStatus, setLocalStatus] = useState<Job["status"] | null>(null);

  const status = localStatus || job?.status;

  useEffect(() => {
    if (status !== "pending") return;
    const t = setInterval(() => setCountdown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [status]);

  const handleStatusUpdate = async (newStatus: Job["status"], label: string) => {
    await updateStatus.mutateAsync({ id: id!, status: newStatus });
    setLocalStatus(newStatus);
    toast({ title: label });
  };

  if (isLoading) {
    return (
      <div className="px-4 py-5 space-y-4 animate-fade-in">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-muted-foreground">Job not found</p>
      </div>
    );
  }

  const workerTools = ["Wire Cutter", "Multimeter", "Screwdriver Set", "Pipe Wrench"];

  return (
    <div className="px-4 py-5 space-y-5 animate-fade-in pb-32">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="touch-target flex items-center gap-1 text-sm font-semibold text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Back
      </button>

      {/* Customer Card */}
      <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
          {job.customerName.charAt(0)}
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-foreground">{job.customerName}</h3>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
            <span>{job.customerRating}</span>
          </div>
        </div>
        <button className="touch-target h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center transition-default hover:bg-primary/20">
          <Phone className="h-5 w-5 text-primary" />
        </button>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <h4 className="text-sm font-bold text-foreground">Job Description</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">{job.serviceType}</span>
          <span>{job.distance}</span>
          <span>•</span>
          <span>{job.postedAt}</span>
        </div>
      </div>

      {/* Map */}
      <div className="space-y-2">
        <h4 className="text-sm font-bold text-foreground">Location</h4>
        <div className="relative h-36 rounded-xl bg-muted border border-border flex items-center justify-center">
          <MapPin className="h-8 w-8 text-primary" />
          <span className="absolute bottom-2 left-3 bg-card rounded-lg px-3 py-1 text-xs font-medium text-foreground shadow-sm border border-border">
            📍 {job.address}
          </span>
        </div>
        <button className="touch-target w-full flex items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-semibold text-primary transition-default hover:bg-primary/5">
          <Navigation className="h-4 w-4" /> Get Directions
        </button>
      </div>

      {/* Payment */}
      <div className="rounded-xl border border-border bg-card p-4 text-center">
        <p className="text-3xl font-bold text-foreground">₹{job.payment}</p>
        <p className="text-sm text-muted-foreground mt-1">Cash on completion</p>
      </div>

      {/* Tools Required */}
      <div className="space-y-2">
        <h4 className="text-sm font-bold text-foreground">Tools Required</h4>
        <div className="space-y-2">
          {job.toolsRequired.map((tool) => {
            const hasTool = workerTools.includes(tool);
            return (
              <div
                key={tool}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5"
              >
                <div className={`h-5 w-5 rounded-full flex items-center justify-center ${
                  hasTool ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {hasTool ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                </div>
                <span className="text-sm text-foreground">{tool}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-card border-t border-border px-4 py-3 space-y-2 z-20">
        {status === "pending" && (
          <>
            <div className="text-center text-xs text-muted-foreground mb-1">
              Respond within <span className="font-bold text-secondary">{countdown}s</span>
            </div>
            <div className="flex gap-3">
              <LoadingButton
                variant="outline"
                className="flex-1 !border-destructive !text-destructive"
                loading={updateStatus.isPending}
                onClick={() => handleStatusUpdate("completed", "Job declined")}
              >
                Decline
              </LoadingButton>
              <LoadingButton
                className="flex-1 !bg-accent"
                loading={updateStatus.isPending}
                onClick={() => handleStatusUpdate("active", "Job accepted! 🎉")}
              >
                Accept Job
              </LoadingButton>
            </div>
          </>
        )}
        {status === "active" && (
          <LoadingButton
            loading={updateStatus.isPending}
            onClick={() => handleStatusUpdate("en_route", "Marked as en route")}
          >
            Mark En Route
          </LoadingButton>
        )}
        {status === "en_route" && (
          <LoadingButton
            loading={updateStatus.isPending}
            onClick={() => handleStatusUpdate("in_progress", "Job started!")}
          >
            Job Started
          </LoadingButton>
        )}
        {status === "in_progress" && (
          <LoadingButton
            loading={updateStatus.isPending}
            className="!bg-accent"
            onClick={() => handleStatusUpdate("completed", "Job completed! 🎉")}
          >
            Complete Job
          </LoadingButton>
        )}

        <button
          onClick={() => navigate(`/messages/${id}`)}
          className="touch-target w-full flex items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-semibold text-foreground transition-default hover:bg-muted"
        >
          <MessageCircle className="h-4 w-4" /> Chat with Customer
        </button>
      </div>
    </div>
  );
}
