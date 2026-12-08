import { jsPDF } from "jspdf";
import type { Booking } from "@/types/studio";

/**
 * Generates and downloads a branded StudioSpace PDF booking invoice/pass.
 */
export function generateInvoicePdf(booking: Booking): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Top Architectural Header Bar
  doc.setFillColor(17, 17, 19); // #111113
  doc.rect(0, 0, pageWidth, 42, "F");

  // Brand Tally-Light Accent Stripe
  doc.setFillColor(234, 88, 12); // #EA580C
  doc.rect(0, 42, pageWidth, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("StudioSpace", margin, 21);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(214, 211, 209);
  doc.text("PRODUCTION STAGE BOOKING INVOICE & PASS", margin, 29);

  // Invoice Number & Status Stamp on Right
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(`INVOICE ${booking.invoiceNumber}`, pageWidth - margin, 20, {
    align: "right",
  });

  const statusText = booking.status.toUpperCase();
  doc.setFillColor(16, 185, 129); // emerald stamp
  doc.roundedRect(pageWidth - margin - 34, 24, 34, 8, 2, 2, "F");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(statusText, pageWidth - margin - 17, 29.5, { align: "center" });

  let y = 58;

  // Studio Details Card
  doc.setDrawColor(231, 229, 228);
  doc.setFillColor(250, 249, 246);
  doc.roundedRect(margin, y, contentWidth, 34, 3, 3, "FD");

  doc.setTextColor(234, 88, 12);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("BOOKED WORKSPACE", margin + 6, y + 8);

  doc.setTextColor(17, 17, 19);
  doc.setFontSize(14);
  doc.text(booking.studioTitle, margin + 6, y + 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(87, 83, 78);
  doc.text(
    `${booking.studioCategory}  •  ${booking.studioLocation}`,
    margin + 6,
    y + 23
  );
  doc.text(
    `Shoot Date: ${booking.date}  •  Call Time: ${booking.startTime} – ${booking.endTime} (${booking.totalHours} hrs)`,
    margin + 6,
    y + 29
  );

  y += 44;

  // Host & Creator Columns
  const colWidth = (contentWidth - 8) / 2;

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, y, colWidth, 30, 3, 3, "FD");
  doc.roundedRect(margin + colWidth + 8, y, colWidth, 30, 3, 3, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(234, 88, 12);
  doc.text("STUDIO HOST", margin + 6, y + 8);
  doc.text("CREATOR / PRODUCER", margin + colWidth + 14, y + 8);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 19);
  doc.text(booking.hostName, margin + 6, y + 16);
  doc.text(booking.userName, margin + colWidth + 14, y + 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(87, 83, 78);
  doc.text(booking.hostEmail, margin + 6, y + 23);
  doc.text(booking.userEmail, margin + colWidth + 14, y + 23);

  y += 40;

  // Itemized Charges Table Header
  doc.setFillColor(243, 241, 236);
  doc.rect(margin, y, contentWidth, 10, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 19);
  doc.text("DESCRIPTION", margin + 5, y + 6.5);
  doc.text("AMOUNT", pageWidth - margin - 5, y + 6.5, { align: "right" });

  y += 16;
  const sessionFee = booking.totalHours * booking.hourlyRate;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(17, 17, 19);
  doc.text(
    `Studio Session (${booking.totalHours} hrs @ $${booking.hourlyRate}/hr)`,
    margin + 5,
    y
  );
  doc.text(`$${sessionFee.toLocaleString()}`, pageWidth - margin - 5, y, {
    align: "right",
  });

  y += 9;
  doc.text("Refundable Equipment & Stage Security Deposit", margin + 5, y);
  doc.text(
    `$${booking.securityDeposit.toLocaleString()}`,
    pageWidth - margin - 5,
    y,
    { align: "right" }
  );

  y += 7;
  doc.setDrawColor(231, 229, 228);
  doc.line(margin, y, pageWidth - margin, y);

  y += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("TOTAL AMOUNT", margin + 5, y);
  doc.setTextColor(234, 88, 12);
  doc.text(
    `$${booking.totalAmount.toLocaleString()}`,
    pageWidth - margin - 5,
    y,
    { align: "right" }
  );

  if (booking.notes?.trim()) {
    y += 16;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(17, 17, 19);
    doc.text("PRODUCTION NOTES", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(87, 83, 78);
    const wrappedNotes = doc.splitTextToSize(booking.notes, contentWidth);
    doc.text(wrappedNotes, margin, y);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 22;
  doc.setDrawColor(231, 229, 228);
  doc.line(margin, footerY - 6, pageWidth - margin, footerY - 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(120, 113, 108);
  doc.text(
    `Issued ${new Date().toLocaleDateString()} • Backed by $2M StudioSpace Liability Protection • Present this pass at stage load-in.`,
    pageWidth / 2,
    footerY,
    { align: "center" }
  );

  doc.save(`StudioSpace-Invoice-${booking.invoiceNumber}.pdf`);
}
