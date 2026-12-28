import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BusinessSettings, Sale, Order, Shipment, DEFAULT_LOGO_IMAGE } from '../types';
import { formatDateTime, formatMoney } from './format';

async function loadLogoDataUrl(url?: string): Promise<string | null> {
  const target = url || DEFAULT_LOGO_IMAGE;
  try {
    const res = await fetch(target);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadSaleInvoicePDF(
  sale: Sale,
  business: BusinessSettings,
  _mode: 'a4' | 'thermal' = 'thermal'
): Promise<void> {
  const sym = business.currencySymbol || 'Rs.';
  const storeName = business.businessName || "Earle's Cafe";
  const tagline = business.tagline || 'The Taste You Desire';
  const logoData = await loadLogoDataUrl(business.logoUrl);

  const renderReceipt = (targetHeight: number, saveFile: boolean): number => {
    const doc = new jsPDF({ unit: 'mm', format: [80, Math.max(90, targetHeight)] });
    let y = 7;

    if (logoData) {
      try {
        doc.addImage(logoData, 'JPEG', 30, y, 20, 20);
        y += 23;
      } catch {
        // ignore logo embed issue
      }
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(0, 59, 43);
    doc.text(storeName, 40, y, { align: 'center' });
    y += 4;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(120, 95, 25);
    doc.text(`Bakers · Sweets · Cafe  |  ${tagline}`, 40, y, { align: 'center' });
    y += 4;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(34, 34, 34);
    doc.setFontSize(7.5);
    if (business.address) {
      const addrLines = doc.splitTextToSize(business.address, 68);
      doc.text(addrLines, 40, y, { align: 'center' });
      y += addrLines.length * 3.5;
    }
    if (business.phone) {
      doc.text(`Tel: ${business.phone}`, 40, y, { align: 'center' });
      y += 3.5;
    }

    doc.setDrawColor(212, 175, 55);
    doc.line(4, y, 76, y);
    y += 4;
    doc.text(`Invoice: ${sale.invoiceNumber}`, 4, y);
    y += 3.5;
    doc.text(`Date: ${formatDateTime(sale.createdAt)}`, 4, y);
    y += 3.5;
    doc.text(`Cashier: ${sale.cashierName}`, 4, y);
    y += 3.5;
    const typeLabel = (sale.orderType || 'takeaway').replace('_', ' ').toUpperCase();
    doc.text(`Type: ${typeLabel}${sale.tableNumber ? ` (Table ${sale.tableNumber})` : ''}`, 4, y);
    y += 3.5;
    if (sale.customerName) {
      doc.text(`Customer: ${sale.customerName}`, 4, y);
      y += 3.5;
    }
    doc.line(4, y, 76, y);
    y += 4;

    doc.setFont('helvetica', 'bold');
    doc.text('Item', 4, y);
    doc.text('Qty', 45, y, { align: 'right' });
    doc.text('Total', 76, y, { align: 'right' });
    y += 3.5;
    doc.setFont('helvetica', 'normal');

    sale.items.forEach((item) => {
      const nameLines = doc.splitTextToSize(item.name, 34);
      doc.text(nameLines, 4, y);
      doc.text(String(item.quantity), 45, y, { align: 'right' });
      doc.text(formatMoney(item.lineTotal, sym), 76, y, { align: 'right' });
      y += Math.max(4, nameLines.length * 3.5);
      doc.setFontSize(6.5);
      doc.text(`${item.sku} @ ${formatMoney(item.unitPrice, sym)}`, 4, y);
      doc.setFontSize(7.5);
      y += 3.5;
    });

    doc.line(4, y, 76, y);
    y += 4;
    doc.text('Subtotal', 4, y);
    doc.text(formatMoney(sale.subtotal, sym), 76, y, { align: 'right' });
    y += 3.5;
    if ((sale.itemDiscountTotal || 0) + (sale.billDiscount || 0) > 0) {
      doc.text('Discount', 4, y);
      doc.text(`-${formatMoney((sale.itemDiscountTotal || 0) + (sale.billDiscount || 0), sym)}`, 76, y, { align: 'right' });
      y += 3.5;
    }
    if ((sale.taxAmount || 0) > 0) {
      doc.text(`Tax (${sale.taxRate || 0}%)`, 4, y);
      doc.text(formatMoney(sale.taxAmount || 0, sym), 76, y, { align: 'right' });
      y += 3.5;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(0, 59, 43);
    doc.text('GRAND TOTAL', 4, y + 1);
    doc.text(formatMoney(sale.grandTotal, sym), 76, y + 1, { align: 'right' });
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(34, 34, 34);
    doc.setFontSize(7.5);
    doc.text(`Payment: ${sale.paymentMethod.replace('_', ' ').toUpperCase()}`, 4, y);
    y += 3.5;
    doc.text(`Received: ${formatMoney(sale.amountReceived, sym)}`, 4, y);
    y += 3.5;
    doc.text(`Change: ${formatMoney(sale.changeAmount, sym)}`, 4, y);
    y += 6;
    doc.setTextColor(0, 59, 43);
    const footerLines = doc.splitTextToSize(
      business.invoiceFooter || `Thank you for visiting ${storeName}.`,
      70
    );
    doc.text(footerLines, 40, y, { align: 'center' });
    y += footerLines.length * 3.5 + 5;

    if (saveFile) {
      doc.save(`${sale.invoiceNumber}.pdf`);
    }
    return y;
  };

  // Measure exact content height first so the 80mm thermal PDF fits snugly with no blank tail
  const measuredHeight = renderReceipt(400, false);
  renderReceipt(measuredHeight, true);
}

export async function downloadOrderLabelPDF(
  order: Order,
  shipment: Shipment | undefined,
  business: BusinessSettings
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: [100, 150] });
  const sym = business.currencySymbol || 'Rs.';
  const logoData = await loadLogoDataUrl(business.logoUrl);

  doc.setFillColor(0, 59, 43);
  doc.rect(4, 4, 92, 24, 'F');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.8);
  doc.rect(4, 4, 92, 142);

  if (logoData) {
    try {
      doc.addImage(logoData, 'JPEG', 7, 6.5, 19, 19);
    } catch {
      // skip
    }
  }

  doc.setTextColor(255, 253, 247);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(business.businessName || "Earle's Cafe", logoData ? 30 : 10, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(212, 175, 55);
  doc.text('BAKERS · SWEETS · CAFE', logoData ? 30 : 10, 20.5);

  doc.setTextColor(34, 34, 34);
  doc.setFontSize(8);
  if (business.phone) doc.text(`Sender Tel: ${business.phone}`, 9, 34);
  if (business.address) {
    const lines = doc.splitTextToSize(`From: ${business.address}`, 82);
    doc.text(lines, 9, 39);
  }

  doc.line(4, 49, 96, 49);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 59, 43);
  doc.text('SHIP TO:', 9, 55);
  doc.setTextColor(34, 34, 34);
  doc.setFontSize(11);
  doc.text(order.customerName, 9, 62);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Phone: ${order.customerPhone}`, 9, 68);
  const addrLines = doc.splitTextToSize(order.deliveryAddress, 82);
  doc.text(addrLines, 9, 74);

  doc.line(4, 96, 96, 96);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Order: ${order.orderNumber}`, 9, 103);
  doc.text(`Tracking: ${shipment?.trackingNumber || order.trackingCode}`, 9, 110);
  if (shipment?.courierName) {
    doc.text(`Courier: ${shipment.courierName}`, 9, 117);
  }

  doc.line(4, 122, 96, 122);
  doc.setFontSize(9);
  doc.text(`Payment: ${order.paymentMethod.replace('_', ' ').toUpperCase()}${order.paymentReference ? ` (Ref: ${order.paymentReference})` : ''}`, 9, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 59, 43);
  doc.text(`Amount: ${formatMoney(order.grandTotal, sym)}`, 9, 136);
  if (order.scheduledDate || order.scheduledSlot) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`${(order.fulfillmentType || 'delivery').toUpperCase()}: ${order.scheduledDate || ''} ${order.scheduledSlot || ''}`, 9, 146);
  }
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(75, 85, 99);
  doc.setFontSize(7.5);
  doc.text(`Items: ${order.items.reduce((s, i) => s + i.quantity, 0)}  ·  ${business.tagline || 'The Taste You Desire'}`, 9, 142);
  doc.save(`label-${order.orderNumber}.pdf`);
}

export async function downloadReportPDF(
  title: string,
  subtitle: string,
  columns: string[],
  rows: (string | number)[][],
  filename: string,
  business?: BusinessSettings
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const logoData = await loadLogoDataUrl(business?.logoUrl);

  doc.setFillColor(0, 59, 43);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1);
  doc.line(0, 28, 210, 28);

  if (logoData) {
    try {
      doc.addImage(logoData, 'JPEG', 14, 4, 20, 20);
    } catch {
      // skip
    }
  }

  const tx = logoData ? 38 : 14;
  doc.setTextColor(255, 253, 247);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`${business?.businessName || "Earle's Cafe"} — ${title}`, tx, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(212, 175, 55);
  doc.text(subtitle, tx, 21);

  autoTable(doc, {
    startY: 34,
    head: [columns],
    body: rows.map((r) => r.map((c) => String(c))),
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    headStyles: { fillColor: [0, 59, 43], textColor: [255, 253, 247] },
  });

  doc.save(`${filename}.pdf`);
}
