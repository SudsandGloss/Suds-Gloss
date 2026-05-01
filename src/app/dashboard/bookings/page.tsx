"use client";

import { useEffect, useState } from "react";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Loader2 } from "lucide-react";
import Link from "next/link";

type Booking = {
  id: string;
  status: string;
  totalHours: number;
  totalPrice: number;
  notes?: string;
  createdAt: string;
  slot: { date: string; startTime: string; endTime: string };
  vehicles: Array<{ type: string; service: string }>;
};

function statusVariant(s: string): "pending" | "approved" | "rejected" | "cancelled" {
  const m: Record<string, "pending" | "approved" | "rejected" | "cancelled"> = {
    PENDING: "pending", APPROVED: "approved", REJECTED: "rejected", CANCELLED: "cancelled",
  };
  return m[s] ?? "secondary";
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then(setBookings)
      .finally(() => setLoading(false));
  }, []);

  async function cancel(id: string) {
    setCancelling(id);
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: "CANCELLED" } : b));
    setCancelling(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-1">{bookings.length} total booking{bookings.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/dashboard/new-booking">
          <Button>New Booking</Button>
        </Link>
      </div>

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <Car className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No bookings found</p>
            <Link href="/dashboard/new-booking"><Button>Book Now</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-semibold text-gray-900 text-lg">
                      {formatDate(b.slot.date)}
                    </p>
                    <p className="text-gray-500 text-sm">
                      {formatTime(b.slot.startTime)} – {formatTime(b.slot.endTime)}
                    </p>
                  </div>
                  <Badge variant={statusVariant(b.status)}>{b.status}</Badge>
                </div>

                <div className="space-y-2 mb-4">
                  {b.vehicles.map((v, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <Car className="h-3.5 w-3.5 text-gray-400" />
                      <span>{v.type} · {v.service.replace("_", " ")}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="text-sm text-gray-500">
                    Est. {b.totalHours}h · <span className="font-medium text-gray-900">{formatCurrency(b.totalPrice)}</span>
                  </div>
                  {(b.status === "PENDING" || b.status === "APPROVED") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => cancel(b.id)}
                      disabled={cancelling === b.id}
                      className="text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
                    >
                      {cancelling === b.id && <Loader2 className="h-3 w-3 animate-spin" />}
                      Cancel
                    </Button>
                  )}
                </div>
                {b.notes && (
                  <p className="text-sm text-gray-500 mt-3 bg-gray-50 rounded-lg p-3">
                    Note: {b.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
