import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface AppNotification {
  id: string;
  type: "job" | "payment" | "system";
  title: string;
  body: string;
  timestamp: Date;
  read: boolean;
  link?: string;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: "n1", type: "job", title: "New Job Request", body: "Electrical wiring repair in Vijay Nagar. Tap to view details.", timestamp: new Date(Date.now() - 2 * 60 * 1000), read: false, link: "/worker/job/j1" },
  { id: "n2", type: "payment", title: "Payment Received", body: "₹450 credited for plumbing service completed yesterday.", timestamp: new Date(Date.now() - 30 * 60 * 1000), read: false, link: "/worker/earnings" },
  { id: "n3", type: "system", title: "Profile Incomplete", body: "Add your tools and skills to get more job matches.", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), read: true },
  { id: "n4", type: "job", title: "Job Completed", body: "Your plumbing service has been marked as completed by the worker.", timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), read: true, link: "/customer/booking/b1" },
  { id: "n5", type: "payment", title: "Subscription Renewed", body: "Your Pro subscription has been renewed for ₹99.", timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), read: true },
  { id: "n6", type: "system", title: "App Updated", body: "GigMatcher has been updated with new features. Check it out!", timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000), read: true },
];

let notifications = [...MOCK_NOTIFICATIONS];

export function useNotifications(filter?: string) {
  return useQuery({
    queryKey: ["notifications", filter],
    queryFn: async () => {
      await delay(600);
      if (filter && filter !== "all") return notifications.filter((n) => n.type === filter);
      return [...notifications];
    },
    refetchInterval: 20000,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => notifications.filter((n) => !n.read).length,
    refetchInterval: 20000,
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await delay(400);
      notifications = notifications.map((n) => ({ ...n, read: true }));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(200);
      notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useDismissNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(200);
      notifications = notifications.filter((n) => n.id !== id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useClearAll() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await delay(400);
      notifications = [];
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
