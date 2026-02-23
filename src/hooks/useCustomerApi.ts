import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// --- Types ---
export interface WorkerCard {
  id: string;
  name: string;
  photo: string;
  rating: number;
  reviewCount: number;
  distance: string;
  rate: number;
  skills: string[];
  tools: string[];
  hasAllTools: boolean;
  missingToolCount: number;
  available: boolean;
  availableDays: boolean[]; // 7 days starting from today
  reviews: Review[];
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  workerPhoto: string;
  workerPhone: string;
  workerRating: number;
  serviceType: string;
  description: string;
  address: string;
  date: string;
  time: string;
  status: "pending" | "accepted" | "en_route" | "in_progress" | "completed" | "cancelled";
  payment: number;
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "refunded";
  eta?: string;
  workerDistance?: string;
}

export interface DashboardData {
  activeBookings: Booking[];
  recentWorkers: WorkerCard[];
}

// --- Mock Data ---
const MOCK_WORKERS: WorkerCard[] = [
  {
    id: "w-1", name: "Rajesh Kumar", photo: "", rating: 4.8, reviewCount: 142,
    distance: "1.2 km", rate: 350, skills: ["Electrician", "AC Technician"],
    tools: ["Multimeter", "Wire Cutter", "Screwdriver Set", "Voltage Tester"],
    hasAllTools: true, missingToolCount: 0, available: true,
    availableDays: [true, true, false, true, true, true, false],
    reviews: [
      { id: "r1", customerName: "Amit S.", rating: 5, comment: "Excellent work! Fixed my wiring issue in 30 minutes. Very professional.", date: "2 days ago" },
      { id: "r2", customerName: "Priya M.", rating: 4, comment: "Good work, came on time. Slightly expensive but quality is great.", date: "1 week ago" },
      { id: "r3", customerName: "Suresh K.", rating: 5, comment: "Best electrician in the area. Highly recommended!", date: "2 weeks ago" },
    ],
  },
  {
    id: "w-2", name: "Sunil Yadav", photo: "", rating: 4.5, reviewCount: 89,
    distance: "2.8 km", rate: 280, skills: ["Plumber", "Mechanic"],
    tools: ["Pipe Wrench", "Teflon Tape", "Plunger"],
    hasAllTools: false, missingToolCount: 1, available: true,
    availableDays: [true, false, true, true, false, true, true],
    reviews: [
      { id: "r4", customerName: "Neha R.", rating: 5, comment: "Fixed leaking pipe quickly. Clean work.", date: "3 days ago" },
      { id: "r5", customerName: "Rahul G.", rating: 4, comment: "Good service but took a bit longer than expected.", date: "1 week ago" },
      { id: "r6", customerName: "Meena D.", rating: 5, comment: "Very reasonable pricing and honest work.", date: "3 weeks ago" },
    ],
  },
  {
    id: "w-3", name: "Vikram Singh", photo: "", rating: 4.9, reviewCount: 210,
    distance: "3.5 km", rate: 450, skills: ["Carpenter", "Painter"],
    tools: ["Saw", "Hammer", "Measuring Tape", "Chisel Set", "Drill Machine"],
    hasAllTools: true, missingToolCount: 0, available: true,
    availableDays: [false, true, true, true, true, false, true],
    reviews: [
      { id: "r7", customerName: "Deepak T.", rating: 5, comment: "Built amazing custom furniture. True craftsman!", date: "1 day ago" },
      { id: "r8", customerName: "Sunita P.", rating: 5, comment: "Beautiful painting work. Very neat and clean.", date: "5 days ago" },
      { id: "r9", customerName: "Ravi K.", rating: 4, comment: "Great quality work. Worth the price.", date: "2 weeks ago" },
    ],
  },
  {
    id: "w-4", name: "Mohan Patel", photo: "", rating: 4.3, reviewCount: 56,
    distance: "5.1 km", rate: 250, skills: ["Painter", "Cleaner"],
    tools: ["Roller Set", "Brush Set", "Drop Cloth"],
    hasAllTools: false, missingToolCount: 2, available: false,
    availableDays: [false, false, true, true, true, true, false],
    reviews: [
      { id: "r10", customerName: "Anita B.", rating: 4, comment: "Decent work. Could improve on edges.", date: "4 days ago" },
      { id: "r11", customerName: "Kiran S.", rating: 5, comment: "Very thorough cleaning. Excellent!", date: "1 week ago" },
      { id: "r12", customerName: "Pooja L.", rating: 4, comment: "Good painter, reasonable rates.", date: "3 weeks ago" },
    ],
  },
];

const MOCK_BOOKINGS: Booking[] = [
  {
    id: "b-1", workerId: "w-1", workerName: "Rajesh Kumar", workerPhoto: "", workerPhone: "+91 98765 43210", workerRating: 4.8,
    serviceType: "Electrician", description: "Fix ceiling fan and install new switch board",
    address: "14, Vijay Nagar, Indore", date: "Today", time: "2:00 PM",
    status: "en_route", payment: 850, paymentMethod: "Cash", paymentStatus: "pending",
    eta: "15 min", workerDistance: "2.3 km",
  },
  {
    id: "b-2", workerId: "w-2", workerName: "Sunil Yadav", workerPhoto: "", workerPhone: "+91 87654 32109", workerRating: 4.5,
    serviceType: "Plumber", description: "Kitchen tap leaking, need washer replacement",
    address: "221, Palasia Square, Indore", date: "Tomorrow", time: "10:00 AM",
    status: "pending", payment: 600, paymentMethod: "UPI", paymentStatus: "pending",
  },
  {
    id: "b-3", workerId: "w-3", workerName: "Vikram Singh", workerPhoto: "", workerPhone: "+91 76543 21098", workerRating: 4.9,
    serviceType: "Carpenter", description: "Custom bookshelf for study room",
    address: "45, Scheme 78, Indore", date: "Feb 20", time: "11:00 AM",
    status: "completed", payment: 1200, paymentMethod: "Cash", paymentStatus: "paid",
  },
  {
    id: "b-4", workerId: "w-4", workerName: "Mohan Patel", workerPhoto: "", workerPhone: "+91 65432 10987", workerRating: 4.3,
    serviceType: "Painter", description: "Full room painting — 2 bedrooms",
    address: "78, AB Road, Indore", date: "Feb 15", time: "9:00 AM",
    status: "cancelled", payment: 2500, paymentMethod: "UPI", paymentStatus: "refunded",
  },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// --- Hooks ---
export function useCustomerDashboard() {
  return useQuery<DashboardData>({
    queryKey: ["customer", "dashboard"],
    queryFn: async () => {
      await delay(800);
      return {
        activeBookings: MOCK_BOOKINGS.filter((b) => b.status !== "completed" && b.status !== "cancelled"),
        recentWorkers: MOCK_WORKERS.slice(0, 4),
      };
    },
  });
}

export function useAvailableWorkers(filters: { sort: string; category?: string }) {
  return useQuery<WorkerCard[]>({
    queryKey: ["customer", "workers", filters],
    queryFn: async () => {
      await delay(800);
      let workers = [...MOCK_WORKERS];
      if (filters.sort === "rating") workers.sort((a, b) => b.rating - a.rating);
      else if (filters.sort === "distance") workers.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
      else if (filters.sort === "price") workers.sort((a, b) => a.rate - b.rate);
      return workers;
    },
  });
}

export function useWorkerPublicProfile(id: string) {
  return useQuery<WorkerCard>({
    queryKey: ["customer", "worker", id],
    queryFn: async () => {
      await delay(800);
      const worker = MOCK_WORKERS.find((w) => w.id === id);
      if (!worker) throw new Error("Worker not found");
      return worker;
    },
  });
}

export function useCustomerBookings(status: "active" | "pending" | "completed" | "cancelled") {
  return useQuery<Booking[]>({
    queryKey: ["customer", "bookings", status],
    queryFn: async () => {
      await delay(800);
      if (status === "active") return MOCK_BOOKINGS.filter((b) => b.status === "accepted" || b.status === "en_route" || b.status === "in_progress");
      if (status === "pending") return MOCK_BOOKINGS.filter((b) => b.status === "pending");
      if (status === "completed") return MOCK_BOOKINGS.filter((b) => b.status === "completed");
      return MOCK_BOOKINGS.filter((b) => b.status === "cancelled");
    },
  });
}

export function useBookingDetail(id: string) {
  return useQuery<Booking>({
    queryKey: ["customer", "booking", id],
    queryFn: async () => {
      await delay(800);
      const booking = MOCK_BOOKINGS.find((b) => b.id === id);
      if (!booking) throw new Error("Booking not found");
      return booking;
    },
    refetchInterval: 15000,
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(800);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer"] });
    },
  });
}

export function useSubmitReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (_data: { bookingId: string; rating: number; comment: string }) => {
      await delay(800);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer"] });
    },
  });
}

export const SERVICE_CATEGORIES = [
  { id: "plumber", label: "Plumber", icon: "🔧" },
  { id: "electrician", label: "Electrician", icon: "⚡" },
  { id: "carpenter", label: "Carpenter", icon: "🪚" },
  { id: "tailor", label: "Tailor", icon: "🧵" },
  { id: "mechanic", label: "Mechanic", icon: "🔩" },
  { id: "painter", label: "Painter", icon: "🎨" },
];

export const TOOLS_BY_SERVICE: Record<string, string[]> = {
  plumber: ["Pipe Wrench", "Teflon Tape", "Basin Wrench", "Plunger"],
  electrician: ["Multimeter", "Wire Cutter", "Screwdriver Set", "Voltage Tester"],
  carpenter: ["Saw", "Hammer", "Measuring Tape", "Chisel Set"],
  tailor: ["Sewing Machine", "Scissors", "Measuring Tape", "Iron"],
  mechanic: ["Wrench Set", "Jack", "Screwdriver Set", "Pliers"],
  painter: ["Roller Set", "Masking Tape", "Drop Cloth", "Brush Set"],
};

export const PRICE_ESTIMATES: Record<string, string> = {
  plumber: "₹200–₹800",
  electrician: "₹300–₹1,000",
  carpenter: "₹500–₹2,500",
  tailor: "₹150–₹600",
  mechanic: "₹400–₹1,500",
  painter: "₹500–₹3,000",
};
