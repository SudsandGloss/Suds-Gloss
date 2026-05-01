"use client";

import { useEffect, useState } from "react";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Car, Loader2, Check, X } from "lucide-react";

type Booking = {
  id: string;
  status: string;
  totalHours: number;
  totalPrice: number;
  notes?: string;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string; phone?: string };
  slot: { date: string; startTime: string; endTime: string };
  vehicles: Array<{ type: string; service: string; hours: number }>;
};

type Filter = "ALL" | "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

function statusVariant(s: string): "pending" | "approved" | "rejected" | "cancelled" {
  const m: Record<string, "pending" | "approved" | "rejected" | "cancelled"> = {
    PENDING: "pending", APPROVED: "approved", REJECTED: "rejected", CANCELLED: "cancelled",
  };
  return m[s] ?? "secondary";
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then(setBookings)
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id: string, status: string) {
    setActing(id + status);
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b));
    }
    setActing(null);
  }

  const filtered = filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);
  const filters: Filter[] = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">All Bookings</h1>
        <p className="text-gray-500 mt-1">{bookings.length} total booking{bookings.length !== 1 ? "s" : ""}</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
              ${filter === f ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300"}`}
          >
            {f === "ALL" ? `All (${bookings.length})` : `${f} (${bookings.filter((b) => b.status === f).length})`}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <Card><CardContent className="text-center py-12 text-gray-500">No bookings found</CardContent></Card>
        ) : (
          filtered.map((b) => (
            <Card key={b.id} className={b.status === "PENDING" ? "border-amber-200 bg-amber-50/30" : ""}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-semibold text-gray-900 text-lg">
                      {b.user.firstName} {b.user.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{b.user.email}{b.user.phone ? ` · ${b.user.phone}` : ""}</p>
                  </div>
                  <Badge variant={statusVariant(b.status)} className="text-sm">{b.status}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">Appointment</p>
                    <p className="text-gray-900 font-medium">{formatDate(b.slot.date)}</p>
                    <p className="text-gray-500">{formatTime(b.slot.startTime)} – {formatTime(b.slot.endTime)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">Estimate</p>
                    <p className="text-gray-900 font-medium">{formatCurrency(b.totalPrice)}</p>
                    <p className="text-gray-500">{b.totalHours} hours</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Vehicles</p>
                  <div className="flex flex-wrap gap-2">
                    {b.vehicles.map((v, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg text-sm">
                        <Car className="h-3 w-3" />
                        {v.type} · {v.service.replace("_", " ")}
                      </span>
                    ))}
                  </div>
                </div>

                {b.notes && (
                  <div className="mb-4 bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
                    <span className="font-medium">Notes:</span> {b.notes}
                  </div>
                )}

                {b.status === "PENDING" && (
                  <div className="flex gap-3 pt-3 border-t border-gray-100">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => updateStatus(b.id, "APPROVED")}
                      disabled={!!acting}
                    >
                      {acting === b.id + "APPROVED" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => updateStatus(b.id, "REJECTED")}
                      disabled={!!acting}
                    >
                      {acting === b.id + "REJECTED" ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                      Reject
                    </Button>
                  </div>
                )}
                {(b.status === "APPROVED" || b.status === "PENDING") && (
                  <div className="pt-3 border-t border-gray-100 mt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(b.id, "CANCELLED")}
                      disabled={!!acting}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      Cancel Booking
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
