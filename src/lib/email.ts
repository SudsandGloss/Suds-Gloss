import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || "Suds and Gloss <noreply@sudsandgloss.com>";

interface BookingEmailData {
  customerName: string;
  customerEmail: string;
  bookingDate: string;
  startTime: string;
  vehicles: Array<{ type: string; service: string }>;
  totalPrice: number;
  totalHours: number;
  bookingId: string;
}

export async function sendBookingConfirmation(data: BookingEmailData) {
  await resend.emails.send({
    from: FROM,
    to: data.customerEmail,
    subject: "Booking Request Received – Suds and Gloss",
    html: bookingConfirmationHtml(data),
  });
}

export async function sendBookingApproved(data: BookingEmailData) {
  await resend.emails.send({
    from: FROM,
    to: data.customerEmail,
    subject: "Your Booking is Confirmed – Suds and Gloss",
    html: bookingApprovedHtml(data),
  });
}

export async function sendBookingRejected(data: BookingEmailData & { reason?: string }) {
  await resend.emails.send({
    from: FROM,
    to: data.customerEmail,
    subject: "Booking Update – Suds and Gloss",
    html: bookingRejectedHtml(data),
  });
}

export async function sendBookingCancelled(data: BookingEmailData) {
  await resend.emails.send({
    from: FROM,
    to: data.customerEmail,
    subject: "Booking Cancelled – Suds and Gloss",
    html: bookingCancelledHtml(data),
  });
}

function baseLayout(content: string) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f4f5; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%); padding: 32px 40px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 700; }
    .header p { color: rgba(255,255,255,0.8); margin: 4px 0 0; font-size: 14px; }
    .body { padding: 32px 40px; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 99px; font-size: 13px; font-weight: 600; margin-bottom: 16px; }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .badge-approved { background: #d1fae5; color: #065f46; }
    .badge-rejected { background: #fee2e2; color: #991b1b; }
    .badge-cancelled { background: #f3f4f6; color: #374151; }
    h2 { color: #111827; margin: 0 0 8px; font-size: 20px; }
    p { color: #6b7280; line-height: 1.6; margin: 0 0 16px; }
    .detail-box { background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0; }
    .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #e5e7eb; }
    .detail-row:last-child { border-bottom: none; font-weight: 600; color: #111827; }
    .detail-label { color: #6b7280; font-size: 14px; }
    .detail-value { color: #111827; font-size: 14px; font-weight: 500; }
    .vehicle-item { background: white; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 14px; margin: 6px 0; display: flex; justify-content: space-between; align-items: center; }
    .footer { background: #f9fafb; padding: 20px 40px; text-align: center; color: #9ca3af; font-size: 12px; border-top: 1px solid #e5e7eb; }
    .cta { display: inline-block; background: #2563eb; color: white; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; margin: 16px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Suds and Gloss</h1>
      <p>Premium Car Detailing</p>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© 2025 Suds and Gloss. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

function vehicleList(vehicles: Array<{ type: string; service: string }>) {
  return vehicles
    .map(
      (v) =>
        `<div class="vehicle-item"><span>${v.type}</span><span>${v.service.replace("_", " ")}</span></div>`
    )
    .join("");
}

function bookingConfirmationHtml(data: BookingEmailData) {
  return baseLayout(`
    <span class="badge badge-pending">Pending Review</span>
    <h2>We received your booking request!</h2>
    <p>Hi ${data.customerName}, thanks for choosing Suds and Gloss. Your booking is pending admin approval — we'll notify you as soon as it's confirmed.</p>
    <div class="detail-box">
      <div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${data.bookingDate}</span></div>
      <div class="detail-row"><span class="detail-label">Start Time</span><span class="detail-value">${data.startTime}</span></div>
      <div class="detail-row"><span class="detail-label">Est. Duration</span><span class="detail-value">${data.totalHours} hrs</span></div>
      <div class="detail-row"><span class="detail-label">Est. Total</span><span class="detail-value">$${data.totalPrice.toFixed(2)}</span></div>
    </div>
    <p><strong>Vehicles:</strong></p>
    ${vehicleList(data.vehicles)}
  `);
}

function bookingApprovedHtml(data: BookingEmailData) {
  return baseLayout(`
    <span class="badge badge-approved">Confirmed</span>
    <h2>Your booking is confirmed!</h2>
    <p>Hi ${data.customerName}, great news — your detailing appointment has been approved. We look forward to seeing you!</p>
    <div class="detail-box">
      <div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${data.bookingDate}</span></div>
      <div class="detail-row"><span class="detail-label">Start Time</span><span class="detail-value">${data.startTime}</span></div>
      <div class="detail-row"><span class="detail-label">Est. Duration</span><span class="detail-value">${data.totalHours} hrs</span></div>
      <div class="detail-row"><span class="detail-label">Est. Total</span><span class="detail-value">$${data.totalPrice.toFixed(2)}</span></div>
    </div>
    <p><strong>Vehicles:</strong></p>
    ${vehicleList(data.vehicles)}
    <p style="margin-top:20px; font-size:14px; color:#6b7280;">Please arrive 5 minutes early. Payment is due at time of service.</p>
  `);
}

function bookingRejectedHtml(data: BookingEmailData & { reason?: string }) {
  return baseLayout(`
    <span class="badge badge-rejected">Not Available</span>
    <h2>We can't accommodate your request</h2>
    <p>Hi ${data.customerName}, unfortunately we're unable to approve your booking at this time.${data.reason ? ` Reason: ${data.reason}` : ""}</p>
    <p>Please visit our site to select a different time slot — we'd love to find a time that works for you.</p>
    <div class="detail-box">
      <div class="detail-row"><span class="detail-label">Requested Date</span><span class="detail-value">${data.bookingDate}</span></div>
      <div class="detail-row"><span class="detail-label">Requested Time</span><span class="detail-value">${data.startTime}</span></div>
    </div>
  `);
}

function bookingCancelledHtml(data: BookingEmailData) {
  return baseLayout(`
    <span class="badge badge-cancelled">Cancelled</span>
    <h2>Your booking has been cancelled</h2>
    <p>Hi ${data.customerName}, your booking for ${data.bookingDate} at ${data.startTime} has been cancelled.</p>
    <p>If you'd like to rebook, head to your dashboard and select a new time slot.</p>
  `);
}
