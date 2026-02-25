import { useState } from "react";
import { useProcessPayment } from "@/hooks/usePaymentApi";
import LoadingButton from "@/components/LoadingButton";
import { CreditCard, FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface PaymentInfoCardProps {
  bookingId: string;
  serviceCharge: number;
  platformFee?: number;
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "refunded" | "failed";
}

export default function PaymentInfoCard({
  bookingId,
  serviceCharge,
  platformFee = 20,
  paymentMethod,
  paymentStatus,
}: PaymentInfoCardProps) {
  const [showPaySheet, setShowPaySheet] = useState(false);
  const processPayment = useProcessPayment();
  const total = serviceCharge + platformFee;

  const statusStyles: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-600",
    paid: "bg-accent/10 text-accent",
    failed: "bg-destructive/10 text-destructive",
    refunded: "bg-muted text-muted-foreground",
  };

  const handlePay = async () => {
    await processPayment.mutateAsync({ bookingId, method: paymentMethod });
    setShowPaySheet(false);
    toast({ title: "Payment successful! ✓", description: `₹${total} paid via ${paymentMethod}` });
  };

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <h4 className="text-sm font-bold text-foreground">Payment</h4>
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Service charge</span>
            <span className="text-foreground">₹{serviceCharge}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Platform fee</span>
            <span className="text-foreground">₹{platformFee}</span>
          </div>
          <div className="border-t border-border pt-1.5 flex justify-between">
            <span className="text-sm font-bold text-foreground">Total</span>
            <span className="text-lg font-bold text-foreground">₹{total}</span>
          </div>
        </div>

        {/* Method + Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{paymentMethod}</span>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[paymentStatus] || statusStyles.pending}`}>
            {paymentStatus}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {paymentStatus === "pending" && (
            <LoadingButton
              loading={false}
              onClick={() => setShowPaySheet(true)}
              className="flex-1"
            >
              Pay Now
            </LoadingButton>
          )}
          <button
            onClick={() => toast({ title: "Receipt ready", description: "PDF receipt saved" })}
            className="touch-target flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2.5 text-xs font-semibold text-foreground transition-default hover:bg-muted"
          >
            <FileText className="h-3.5 w-3.5" /> Receipt
          </button>
        </div>
      </div>

      {/* Payment Bottom Sheet */}
      {showPaySheet && (
        <>
          <div className="fixed inset-0 z-[9999] bg-foreground/30 animate-fade-in" onClick={() => setShowPaySheet(false)} />
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-[430px] bg-card rounded-t-2xl border-t border-border p-5 animate-slide-up max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-foreground mb-1">Confirm Payment</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Pay <span className="font-bold text-foreground">₹{total}</span> via {paymentMethod}?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPaySheet(false)}
                className="flex-1 touch-target rounded-lg border border-border py-3 text-sm font-semibold text-foreground transition-default hover:bg-muted"
              >
                Cancel
              </button>
              <LoadingButton
                loading={processPayment.isPending}
                onClick={handlePay}
                className="flex-1"
              >
                Pay ₹{total}
              </LoadingButton>
            </div>
          </div>
        </>
      )}
    </>
  );
}
