import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// --- Types ---
export interface WorkerStats {
  todayEarnings: number;
  weekEarnings: number;
  activeJobs: number;
  rating: number;
}

export interface Job {
  id: string;
  customerName: string;
  customerPhoto: string;
  serviceType: string;
  distance: string;
  payment: number;
  status: "pending" | "active" | "en_route" | "in_progress" | "completed";
  urgency: "normal" | "urgent" | "scheduled";
  description: string;
  address: string;
  phone: string;
  customerRating: number;
  toolsRequired: string[];
  postedAt: string;
}

export interface Transaction {
  id: string;
  date: string;
  jobType: string;
  customerName: string;
  amount: number;
  status: "paid" | "pending" | "processing";
}

export interface EarningsData {
  total: number;
  chartData: { day: string; amount: number }[];
  transactions: Transaction[];
}

// --- Mock Data ---
const MOCK_JOBS: Job[] = [
  {
    id: "job-1",
    customerName: "Rahul Sharma",
    customerPhoto: "",
    serviceType: "Electrician",
    distance: "2.3 km",
    payment: 850,
    status: "active",
    urgency: "urgent",
    description: "Fix ceiling fan wiring and install new switch board in bedroom. Need to check earthing as well.",
    address: "14, Vijay Nagar, Indore",
    phone: "+91 98765 43210",
    customerRating: 4.5,
    toolsRequired: ["Wire Cutter", "Multimeter", "Screwdriver Set"],
    postedAt: "30 min ago",
  },
  {
    id: "job-2",
    customerName: "Priya Patel",
    customerPhoto: "",
    serviceType: "Plumber",
    distance: "4.1 km",
    payment: 600,
    status: "pending",
    urgency: "normal",
    description: "Kitchen tap is leaking. Need replacement of washer and check pipeline pressure.",
    address: "221, Palasia Square, Indore",
    phone: "+91 87654 32109",
    customerRating: 4.8,
    toolsRequired: ["Pipe Wrench", "Teflon Tape", "Basin Wrench"],
    postedAt: "1 hr ago",
  },
  {
    id: "job-3",
    customerName: "Amit Verma",
    customerPhoto: "",
    serviceType: "Carpenter",
    distance: "1.5 km",
    payment: 1200,
    status: "completed",
    urgency: "scheduled",
    description: "Build custom bookshelf for study room. Dimensions: 6ft x 4ft, teak wood.",
    address: "45, Scheme 78, Indore",
    phone: "+91 76543 21098",
    customerRating: 4.2,
    toolsRequired: ["Saw", "Hammer", "Measuring Tape"],
    postedAt: "2 days ago",
  },
  {
    id: "job-4",
    customerName: "Sneha Gupta",
    customerPhoto: "",
    serviceType: "Painter",
    distance: "3.8 km",
    payment: 2500,
    status: "pending",
    urgency: "urgent",
    description: "Full room painting — 2 bedrooms. Asian Paints Royale, light blue shade.",
    address: "78, AB Road, Indore",
    phone: "+91 65432 10987",
    customerRating: 4.9,
    toolsRequired: ["Roller Set", "Masking Tape", "Drop Cloth"],
    postedAt: "15 min ago",
  },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- Hooks ---
export function useWorkerDashboard() {
  return useQuery<{ stats: WorkerStats; activeJobs: Job[]; demandAlert: string }>({
    queryKey: ["worker", "dashboard"],
    queryFn: async () => {
      await delay(800);
      return {
        stats: { todayEarnings: 1850, weekEarnings: 8400, activeJobs: 2, rating: 4.6 },
        activeJobs: MOCK_JOBS.filter((j) => j.status === "active" || j.status === "pending").slice(0, 2),
        demandAlert: "High demand for Electricians this Saturday — Diwali prep!",
      };
    },
    refetchInterval: 30000,
  });
}

export function useWorkerJobs(filter: "pending" | "active" | "completed") {
  return useQuery<Job[]>({
    queryKey: ["worker", "jobs", filter],
    queryFn: async () => {
      await delay(800);
      if (filter === "active") return MOCK_JOBS.filter((j) => j.status === "active" || j.status === "en_route" || j.status === "in_progress");
      if (filter === "completed") return MOCK_JOBS.filter((j) => j.status === "completed");
      return MOCK_JOBS.filter((j) => j.status === "pending");
    },
    refetchInterval: 30000,
  });
}

export function useJobDetail(id: string) {
  return useQuery<Job>({
    queryKey: ["worker", "job", id],
    queryFn: async () => {
      await delay(800);
      const job = MOCK_JOBS.find((j) => j.id === id);
      if (!job) throw new Error("Job not found");
      return job;
    },
  });
}

export function useUpdateJobStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Job["status"] }) => {
      await delay(800);
      return { id, status };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["worker"] });
    },
  });
}

export function useEarnings(period: "today" | "week" | "month") {
  return useQuery<EarningsData>({
    queryKey: ["worker", "earnings", period],
    queryFn: async () => {
      await delay(800);
      const days = period === "today" ? ["Today"] : period === "week" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : Array.from({ length: 30 }, (_, i) => `${i + 1}`);
      const total = period === "today" ? 1850 : period === "week" ? 8400 : 34200;
      return {
        total,
        chartData: days.map((day) => ({ day, amount: Math.floor(Math.random() * 2000) + 500 })),
        transactions: [
          { id: "t1", date: "Today, 2:30 PM", jobType: "Electrician", customerName: "Rahul Sharma", amount: 850, status: "paid" },
          { id: "t2", date: "Today, 11:00 AM", jobType: "Plumber", customerName: "Priya Patel", amount: 600, status: "paid" },
          { id: "t3", date: "Yesterday", jobType: "Carpenter", customerName: "Amit Verma", amount: 1200, status: "processing" },
          { id: "t4", date: "2 days ago", jobType: "Painter", customerName: "Sneha Gupta", amount: 2500, status: "pending" },
        ],
      };
    },
  });
}

// --- Skills/Tools Data ---
export const SKILL_OPTIONS = [
  "Plumber", "Electrician", "Carpenter", "Tailor", "Mechanic", "Painter",
  "Mason", "Welder", "AC Technician", "Appliance Repair", "Gardener", "Cleaner",
];

export const TOOLS_BY_SKILL: Record<string, string[]> = {
  Plumber: ["Pipe Wrench", "Teflon Tape", "Basin Wrench", "Plunger", "Pipe Cutter"],
  Electrician: ["Multimeter", "Wire Cutter", "Screwdriver Set", "Wire Stripper", "Voltage Tester"],
  Carpenter: ["Saw", "Hammer", "Measuring Tape", "Chisel Set", "Drill Machine"],
  Tailor: ["Sewing Machine", "Scissors", "Measuring Tape", "Iron", "Thread Set"],
  Mechanic: ["Wrench Set", "Jack", "Screwdriver Set", "Pliers", "Oil Can"],
  Painter: ["Roller Set", "Masking Tape", "Drop Cloth", "Brush Set", "Paint Sprayer"],
  Mason: ["Trowel", "Level", "Plumb Bob", "Mixing Pan", "Float"],
  Welder: ["Welding Machine", "Helmet", "Clamps", "Angle Grinder", "Electrode Holder"],
  "AC Technician": ["Manifold Gauge", "Vacuum Pump", "Flaring Tool", "Leak Detector", "Refrigerant"],
  "Appliance Repair": ["Multimeter", "Soldering Iron", "Screwdriver Set", "Pliers", "Heat Gun"],
  Gardener: ["Pruning Shears", "Shovel", "Rake", "Hose", "Wheelbarrow"],
  Cleaner: ["Vacuum Cleaner", "Mop Set", "Squeegee", "Spray Bottles", "Gloves"],
};
