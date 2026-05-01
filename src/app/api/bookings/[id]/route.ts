import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendBookingApproved, sendBookingRejected, sendBookingCancelled } from "@/lib/email";
import { formatDate, formatTime } from "@/lib/utils";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { user: true, slot: true, vehicles: true },
  });

  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.user.role !== "ADMIN" && booking.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(booking);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { status } = body;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { user: true, slot: true, vehicles: true },
  });

  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isAdmin = session.user.role === "ADMIN";
  const isOwner = booking.userId === session.user.id;

  if (!isAdmin && !isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Only admin can approve/reject; users can only cancel
  if (!isAdmin && status !== "CANCELLED") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status },
    include: { user: true, slot: true, vehicles: true },
  });

  if (status === "CANCELLED" || status === "REJECTED") {
    await prisma.availableSlot.update({
      where: { id: booking.slotId },
      data: { isBooked: false },
    });
  }

  const emailData = {
    customerName: `${booking.user.firstName} ${booking.user.lastName}`,
    customerEmail: booking.user.email,
    bookingDate: formatDate(booking.slot.date),
    startTime: formatTime(booking.slot.startTime),
    vehicles: booking.vehicles.map((v) => ({ type: v.type, service: v.service })),
    totalPrice: booking.totalPrice,
    totalHours: booking.totalHours,
    bookingId: booking.id,
  };

  try {
    if (status === "APPROVED") await sendBookingApproved(emailData);
    else if (status === "REJECTED") await sendBookingRejected({ ...emailData, reason: body.reason });
    else if (status === "CANCELLED") await sendBookingCancelled(emailData);
  } catch {}

  return NextResponse.json(updated);
}
