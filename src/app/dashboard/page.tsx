import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { CalendarPlus, Clock, CheckCircle, XCircle, Car } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";

function statusVariant(status: string) {
  const map: Record<string, "pending" | "approved" | "rejected" | "cancelled"> = {
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
    CANCELLED: "cancelled",
  };
  return map[status] ?? "secondary";
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [bookings, upcoming] = await Promise.all([
    prisma.booking.findMany({
      where: { userId },
      include: { slot: true, vehicles: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.booking.count({
      where: { userId, status: "APPROVED", slot: { date: { gte: new Date() } } },
    }),
  ]);

  const pending = bookings.filter((b) => b.status === "PENDING").length;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {session!.user.firstName}!
        </h1>
        <p className="text-gray-500 mt-1">Manage your detailing appointments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Upcoming", value: upcoming, icon: CalendarPlus, color: "text-blue-600 bg-blue-50" },
          { label: "Pending", value: pending, icon: Clock, color: "text-amber-600 bg-amber-50" },
          { label: "Total Bookings", value: bookings.length, icon: Car, color: "text-gray-600 bg-gray-100" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Bookings</CardTitle>
          <Link href="/dashboard/new-booking">
            <Button size="sm">
              <CalendarPlus className="h-4 w-4" />
              New Booking
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <Car className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">No bookings yet</p>
              <Link href="/dashboard/new-booking">
                <Button>Book Your First Appointment</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatDate(b.slot.date)} · {formatTime(b.slot.startTime)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {b.vehicles.length} vehicle{b.vehicles.length > 1 ? "s" : ""} · {formatCurrency(b.totalPrice)} est.
                    </p>
                  </div>
                  <Badge variant={statusVariant(b.status)}>{b.status}</Badge>
                </div>
              ))}
              {bookings.length === 5 && (
                <Link href="/dashboard/bookings" className="block text-center text-sm text-blue-600 hover:underline pt-2">
                  View all bookings →
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
