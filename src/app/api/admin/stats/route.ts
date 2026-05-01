import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [totalBookings, pending, approved, totalRevenue, totalCustomers] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "APPROVED" } }),
    prisma.booking.aggregate({
      _sum: { totalPrice: true },
      where: { status: "APPROVED" },
    }),
    prisma.user.count({ where: { role: "USER" } }),
  ]);

  return NextResponse.json({
    totalBookings,
    pending,
    approved,
    totalRevenue: totalRevenue._sum.totalPrice ?? 0,
    totalCustomers,
  });
}
