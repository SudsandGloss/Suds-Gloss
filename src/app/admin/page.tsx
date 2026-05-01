import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Users, Calendar, BookOpen, DollarSign, Clock, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";

function statusVariant(s: string): "pending" | "approved" | "rejected" | "cancelled" {
  const m: Record<string, "pending" | "approved" | "rejected" | "cancelled"> = {
    PENDING: "pending", APPROVED: "approved", REJECTED: "rejected", CANCELLED: "cancelled",
  };
  return m[s] ?? "secondary";
}

export default async function AdminPage() {
  const [totalBookings, pending, approved, revenue, customers, recent] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "APPROVED" } }),
    prisma.booking.aggregate({ _sum: { totalPrice: true }, where: { status: "APPROVED" } }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.booking.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { user: true, slot: true, vehicles: true },
    }),
  ]);

  const stats = [
    { label: "Total Bookings", value: totalBookings, icon: BookOpen, color: "text-blue-600 bg-blue-50" },
    { label: "Pending Review", value: pending, icon: Clock, color: "text-amber-600 bg-amber-50" },
    { label: "Approved", value: approved, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
    { label: "Revenue (Est.)", value: formatCurrency(revenue._sum.totalPrice ?? 0), icon: DollarSign, color: "text-purple-600 bg-purple-50" },
    { label: "Customers", value: customers, icon: Users, color: "text-gray-600 bg-gray-100" },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of Suds & Gloss operations</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Bookings</CardTitle>
          <Link href="/admin/bookings"><Button variant="outline" size="sm">View All</Button></Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recent.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {b.user.firstName} {b.user.lastName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDate(b.slot.date)} · {formatTime(b.slot.startTime)} · {b.vehicles.length} vehicle{b.vehicles.length > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700">{formatCurrency(b.totalPrice)}</span>
                  <Badge variant={statusVariant(b.status)}>{b.status}</Badge>
                  {b.status === "PENDING" && (
                    <Link href="/admin/bookings">
                      <Button size="sm">Review</Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
            {recent.length === 0 && (
              <p className="text-center text-gray-500 py-8">No bookings yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
