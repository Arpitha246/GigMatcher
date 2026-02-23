import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type JobStatus, getStatusToastMessage } from "@/lib/jobStateMachine";
import { toast } from "@/hooks/use-toast";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// In-memory store for job statuses (simulates server state)
const jobStatusStore: Record<string, JobStatus> = {};

export function useJobStatusPolling(jobId: string, initialStatus?: JobStatus) {
  return useQuery<JobStatus>({
    queryKey: ["jobStatus", jobId],
    queryFn: async () => {
      await delay(300);
      return jobStatusStore[jobId] || initialStatus || "pending";
    },
    refetchInterval: 10000,
    enabled: !!jobId,
  });
}

export function useJobStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, status }: { jobId: string; status: JobStatus }) => {
      await delay(600);
      jobStatusStore[jobId] = status;
      return status;
    },
    onSuccess: (status, { jobId }) => {
      qc.setQueryData(["jobStatus", jobId], status);
      qc.invalidateQueries({ queryKey: ["worker"] });
      qc.invalidateQueries({ queryKey: ["customer"] });
      toast({ title: getStatusToastMessage(status) });
    },
  });
}

// --- Messages ---
export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isMine: boolean;
}

const MOCK_MESSAGES: Record<string, Message[]> = {};

function getDefaultMessages(jobId: string): Message[] {
  return [
    { id: "m1", senderId: "w1", senderName: "Rajesh", text: "Hello! I've accepted your job request.", timestamp: "2:00 PM", isMine: false },
    { id: "m2", senderId: "c1", senderName: "You", text: "Great! When can you arrive?", timestamp: "2:01 PM", isMine: true },
    { id: "m3", senderId: "w1", senderName: "Rajesh", text: "I'll be there in about 15 minutes. Preparing my tools now.", timestamp: "2:02 PM", isMine: false },
    { id: "m4", senderId: "c1", senderName: "You", text: "Perfect, I'll keep the gate open. Thanks!", timestamp: "2:03 PM", isMine: true },
  ];
}

export function useMessages(jobId: string) {
  return useQuery<Message[]>({
    queryKey: ["messages", jobId],
    queryFn: async () => {
      await delay(500);
      if (!MOCK_MESSAGES[jobId]) {
        MOCK_MESSAGES[jobId] = getDefaultMessages(jobId);
      }
      return [...MOCK_MESSAGES[jobId]];
    },
    refetchInterval: 5000,
    enabled: !!jobId,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, text }: { jobId: string; text: string }) => {
      await delay(400);
      const msg: Message = {
        id: `m-${Date.now()}`,
        senderId: "c1",
        senderName: "You",
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isMine: true,
      };
      if (!MOCK_MESSAGES[jobId]) {
        MOCK_MESSAGES[jobId] = getDefaultMessages(jobId);
      }
      MOCK_MESSAGES[jobId].push(msg);
      return msg;
    },
    onSuccess: (_msg, { jobId }) => {
      qc.invalidateQueries({ queryKey: ["messages", jobId] });
    },
  });
}

// --- Live Location ---
export function useLiveLocation(jobId: string, isTracking: boolean) {
  return useQuery<{ distance: string; lat: number; lng: number }>({
    queryKey: ["liveLocation", jobId],
    queryFn: async () => {
      await delay(300);
      // Simulate decreasing distance
      const distances = ["3.2", "2.8", "2.1", "1.8", "1.2", "0.8", "0.3", "0.1"];
      const tick = Math.floor(Date.now() / 15000) % distances.length;
      return {
        distance: `${distances[tick]} km`,
        lat: 22.7196 + Math.random() * 0.01,
        lng: 75.8577 + Math.random() * 0.01,
      };
    },
    refetchInterval: 15000,
    enabled: isTracking,
  });
}
