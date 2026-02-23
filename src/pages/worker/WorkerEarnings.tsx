import { useState } from "react";
import { useEarnings } from "@/hooks/useWorkerApi";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Download, Crown } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const PERIODS = ["today", "week", "month"] as const;
type Period = (typeof PERIODS)[number];

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  week: "This Week",
  month: "This Month",
};

export default function WorkerEarnings() {
  const [period, setPeriod] = useState<Period>("week");
  const { data, isLoading } = useEarnings(period);

  const statusChip = (s: string) => {
    if (s === "paid") return "bg-accent/10 text-accent";
    if (s === "processing") return "bg-primary/10 text-primary";
    return "bg-secondary/10 text-secondary";
  };

  if (isLoading) {
    return (
      <div className="px-4 py-5 space-y-4 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-5 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Earnings</h2>

      {/* Period Selector */}
      <div className="flex gap-2">
        {PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 touch-target rounded-lg py-2.5 text-sm font-semibold transition-default ${
              period === p
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Hero number */}
      <div className="rounded-xl bg-primary/5 border border-primary/20 p-5 text-center">
        <p className="text-sm text-muted-foreground mb-1">{PERIOD_LABELS[period]}</p>
        <p className="text-4xl font-bold text-foreground">₹{data?.total.toLocaleString()}</p>
      </div>

      {/* Chart */}
      {data && data.chartData.length > 1 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data.chartData}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid hsl(var(--border))",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="amount" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Transactions */}
      <div>
        <h3 className="text-base font-bold text-foreground mb-3">Transactions</h3>
        <div className="space-y-2">
          {data?.transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{tx.jobType}</p>
                <p className="text-xs text-muted-foreground">
                  {tx.customerName} • {tx.date}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground">₹{tx.amount}</p>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusChip(tx.status)}`}>
                  {tx.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Download */}
      <button
        onClick={() => toast({ title: "Report downloaded", description: "PDF report saved to your device" })}
        className="touch-target w-full flex items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-semibold text-foreground transition-default hover:bg-muted"
      >
        <Download className="h-4 w-4" /> Download PDF Report
      </button>

      {/* Pro Banner */}
      <div className="rounded-xl bg-gradient-to-r from-primary to-primary/80 p-4 flex items-center gap-3">
        <Crown className="h-8 w-8 text-primary-foreground shrink-0" />
        <div>
          <p className="text-sm font-bold text-primary-foreground">Upgrade to Pro</p>
          <p className="text-xs text-primary-foreground/80">₹99/month for priority matching & premium support</p>
        </div>
      </div>
    </div>
  );
}
