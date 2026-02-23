import { useAuth } from "@/context/AuthContext";
import { WifiOff } from "lucide-react";

export default function OfflineBanner() {
  const { isOnline } = useAuth();
  if (isOnline) return null;

  return (
    <div className="offline-banner flex items-center justify-center gap-2 animate-slide-up">
      <WifiOff className="h-4 w-4" />
      <span>You are offline. Showing cached data.</span>
    </div>
  );
}
