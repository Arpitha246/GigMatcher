import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// --- Types ---
export interface EnhancedEarningsData {
  total: number;
  previousTotal: number;
  percentChange: number;
  isUp: boolean;
  grossEarnings: number;
  commission: number;
  netPayout: number;
  jobsCompleted: number;
  chartData: { day: string; amount: number; average: number }[];
  transactions: EarningsTransaction[];
}

export interface EarningsTransaction {
  id: string;
  date: string;
  serviceType: string;
  serviceIcon: string;
  customerName: string;
  grossAmount: number;
  netAmount: number;
  status: "paid" | "pending" | "processing";
}

export interface PaymentMethod {
  id: string;
  type: "upi" | "card";
  label: string;
  identifier: string; // masked
  isDefault: boolean;
}

export interface SubscriptionStatus {
  plan: "free" | "pro";
  renewalDate?: string;
  paymentHistory: SubscriptionPayment[];
}

export interface SubscriptionPayment {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "failed";
}

export interface InvoiceData {
  id: string;
  invoiceNumber: string;
  date: string;
  workerName: string;
  workerPhone: string;
  customerName: string;
  customerPhone: string;
  serviceDescription: string;
  hours: number;
  rate: number;
  subtotal: number;
  grossAmount: number;
  commission: number;
  netAmount: number;
  paymentMethod: string;
  transactionId: string;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- Mock Data ---
const MOCK_TRANSACTIONS: EarningsTransaction[] = [
  { id: "et1", date: "Today, 2:30 PM", serviceType: "Electrician", serviceIcon: "⚡", customerName: "Rahul Sharma", grossAmount: 850, netAmount: 765, status: "paid" },
  { id: "et2", date: "Today, 11:00 AM", serviceType: "Plumber", serviceIcon: "🔧", customerName: "Priya Patel", grossAmount: 600, netAmount: 540, status: "paid" },
  { id: "et3", date: "Yesterday", serviceType: "Carpenter", serviceIcon: "🪚", customerName: "Amit Verma", grossAmount: 1200, netAmount: 1080, status: "processing" },
  { id: "et4", date: "2 days ago", serviceType: "Painter", serviceIcon: "🎨", customerName: "Sneha Gupta", grossAmount: 2500, netAmount: 2250, status: "pending" },
  { id: "et5", date: "3 days ago", serviceType: "Electrician", serviceIcon: "⚡", customerName: "Kiran Das", grossAmount: 950, netAmount: 855, status: "paid" },
];

const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  { id: "pm-1", type: "upi", label: "UPI", identifier: "user@upi", isDefault: true },
];

const MOCK_INVOICE: InvoiceData = {
  id: "inv-1",
  invoiceNumber: "GIG-2024-00142",
  date: "Feb 23, 2026",
  workerName: "Rajesh Kumar",
  workerPhone: "+91 99999 99999",
  customerName: "Rahul Sharma",
  customerPhone: "+91 98765 43210",
  serviceDescription: "Ceiling fan wiring repair & switch board installation",
  hours: 2,
  rate: 425,
  subtotal: 850,
  grossAmount: 850,
  commission: 85,
  netAmount: 765,
  paymentMethod: "UPI (user@upi)",
  transactionId: "TXN-GIG-8A3F2D",
};

// --- Hooks ---
export function useEnhancedEarnings(period: "today" | "week" | "month" | "custom") {
  return useQuery<EnhancedEarningsData>({
    queryKey: ["worker", "enhanced-earnings", period],
    queryFn: async () => {
      await delay(800);
      const days = period === "today" ? ["Today"] : period === "week"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        : Array.from({ length: 30 }, (_, i) => `${i + 1}`);
      const totals: Record<string, number> = { today: 1850, week: 8400, month: 34200, custom: 15600 };
      const prevTotals: Record<string, number> = { today: 1400, week: 7200, month: 31000, custom: 14200 };
      const total = totals[period];
      const previousTotal = prevTotals[period];
      const gross = total;
      const commission = Math.round(gross * 0.1);
      const avg = Math.round(gross / days.length);
      return {
        total,
        previousTotal,
        percentChange: Math.round(((total - previousTotal) / previousTotal) * 100),
        isUp: total >= previousTotal,
        grossEarnings: gross,
        commission,
        netPayout: gross - commission,
        jobsCompleted: period === "today" ? 3 : period === "week" ? 12 : 48,
        chartData: days.map((day) => ({
          day,
          amount: Math.floor(Math.random() * 2000) + 500,
          average: avg,
        })),
        transactions: MOCK_TRANSACTIONS,
      };
    },
  });
}

export function usePaymentMethods() {
  return useQuery<PaymentMethod[]>({
    queryKey: ["customer", "payment-methods"],
    queryFn: async () => {
      await delay(800);
      return [...MOCK_PAYMENT_METHODS];
    },
  });
}

export function useAddPaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { type: "upi" | "card"; identifier: string }) => {
      await delay(1000);
      return { id: `pm-${Date.now()}`, ...data, label: data.type === "upi" ? "UPI" : "Card", isDefault: false };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer", "payment-methods"] });
    },
  });
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(800);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer", "payment-methods"] });
    },
  });
}

export function useSetDefaultPaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(600);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer", "payment-methods"] });
    },
  });
}

export function useProcessPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (_data: { bookingId: string; method: string }) => {
      await delay(2000);
      return { success: true };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer"] });
    },
  });
}

export function useSubscriptionStatus() {
  return useQuery<SubscriptionStatus>({
    queryKey: ["worker", "subscription"],
    queryFn: async () => {
      await delay(800);
      return {
        plan: "free",
        paymentHistory: [
          { id: "sp1", date: "Jan 15, 2026", amount: 99, status: "paid" },
          { id: "sp2", date: "Dec 15, 2025", amount: 99, status: "paid" },
        ],
      };
    },
  });
}

export function useUpgradeSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (_method: string) => {
      await delay(2000);
      return { success: true };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["worker", "subscription"] });
    },
  });
}

export function useCancelSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await delay(1000);
      return { success: true };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["worker", "subscription"] });
    },
  });
}

export function useInvoice(id: string) {
  return useQuery<InvoiceData>({
    queryKey: ["worker", "invoice", id],
    queryFn: async () => {
      await delay(800);
      return { ...MOCK_INVOICE, id };
    },
  });
}

// Pro benefits
export const PRO_BENEFITS = [
  "Priority job matching",
  "Demand alerts & insights",
  "Unlimited job accepts",
  "Income PDF reports",
  "Pro badge on profile",
];

export const PLAN_COMPARISON = [
  { feature: "Job accepts per day", free: "5", pro: "Unlimited" },
  { feature: "Priority matching", free: false, pro: true },
  { feature: "Demand alerts", free: false, pro: true },
  { feature: "PDF reports", free: false, pro: true },
  { feature: "Pro badge", free: false, pro: true },
  { feature: "Commission rate", free: "10%", pro: "8%" },
  { feature: "Support", free: "Standard", pro: "Priority" },
];
