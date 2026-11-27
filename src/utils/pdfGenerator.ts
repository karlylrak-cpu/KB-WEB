import { jsPDF } from 'jspdf';

export interface QuotePdfItem {
  name: string;
  sku: string;
  variant: string;
  quantity: number;
  unitPriceLabel: string;
  subtotalLabel: string;
  personalizationNote?: string;
}

export interface QuotePdfPayload {
  quoteRef: string;
  modeLabel: string;
  marketLabel: string;
  currencyNote: string;
  clientName?: string;
  items: QuotePdfItem[];
  totalLabel: string;
  whatsappFormatted: string;
}

/**
 * Generates a branded commercial quote PDF for KB Taller Creativo.
 * Strictly contains ONLY public customer-facing details (never internal costs, margins, or suppliers).
 */
export function downloadCommercialQuotePdf(payload: QuotePdfPayload) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header bar in Negro Carbón
  doc.setFillColor(23, 23, 23);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Accent bar in Turquesa KB
  doc.setFillColor(40, 214, 191);
  doc.rect(0, 34, pageWidth, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('KB TALLER CREATIVO', 16, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(40, 214, 191);
  doc.text('Damos identidad a tus ideas · www.kbtallercreativo.com', 16, 23);

  doc.setTextColor(220, 220, 220);
  doc.setFontSize(9);
  doc.text(`Ref: ${payload.quoteRef}`, pageWidth - 16, 15, { align: 'right' });
  doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES')}`, pageWidth - 16, 22, { align: 'right' });

  // Quote Meta
  let y = 48;
  doc.setTextColor(23, 23, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Presupuesto Comercial Orientativo', 16, y);

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(80, 80, 80);
  doc.text(`Modalidad: ${payload.modeLabel}`, 16, y);
  doc.text(`Mercado: ${payload.marketLabel}`, 110, y);

  if (payload.clientName) {
    y += 6;
    doc.text(`Cliente / Marca: ${payload.clientName}`, 16, y);
  }

  y += 8;
  doc.setFillColor(247, 244, 238);
  doc.roundedRect(16, y, pageWidth - 32, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(23, 23, 23);
  doc.text('PRODUCTO / VARIANTE', 20, y + 6.5);
  doc.text('CANT.', 120, y + 6.5, { align: 'right' });
  doc.text('PRECIO', 152, y + 6.5, { align: 'right' });
  doc.text('SUBTOTAL', pageWidth - 20, y + 6.5, { align: 'right' });

  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  payload.items.forEach((item) => {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    doc.setTextColor(23, 23, 23);
    doc.setFont('helvetica', 'bold');
    doc.text(item.name.slice(0, 52), 20, y);
    doc.setFont('helvetica', 'normal');
    doc.text(String(item.quantity), 120, y, { align: 'right' });
    doc.text(item.unitPriceLabel, 152, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(item.subtotalLabel, pageWidth - 20, y, { align: 'right' });

    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(110, 110, 110);
    doc.text(`SKU: ${item.sku} · Variante: ${item.variant}`, 20, y);

    if (item.personalizationNote) {
      y += 4.5;
      doc.text(`Personalización: ${item.personalizationNote.slice(0, 80)}`, 20, y);
    }

    y += 5;
    doc.setDrawColor(233, 234, 236);
    doc.line(16, y, pageWidth - 16, y);
    y += 6;
    doc.setFontSize(9);
  });

  // Total Box
  y += 4;
  doc.setFillColor(23, 23, 23);
  doc.roundedRect(110, y, pageWidth - 126, 14, 2, 2, 'F');
  doc.setTextColor(40, 214, 191);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('TOTAL ESTIMADO:', 116, y + 9);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.text(payload.totalLabel, pageWidth - 20, y + 9, { align: 'right' });

  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 90, 90);
  const splitNote = doc.splitTextToSize(payload.currencyNote, pageWidth - 32);
  doc.text(splitNote, 16, y);

  y += splitNote.length * 5 + 8;
  doc.setTextColor(23, 23, 23);
  doc.setFont('helvetica', 'bold');
  doc.text(`Contacto directo WhatsApp: ${payload.whatsappFormatted} · hola@kbtallercreativo.com`, 16, y);

  doc.save(`${payload.quoteRef}.pdf`);
}

export interface TechnicalReportPdfPayload {
  reference: string;
  clientName: string;
  serviceType: string;
  deviceInfo: string;
  priority: string;
  status: string;
  assignedTo: string;
  diagnosis: string;
  warrantyInfo: string;
  hoursLogged: number;
  createdAt: string;
}

export function downloadTechnicalReportPdf(report: TechnicalReportPdfPayload) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(23, 23, 23);
  doc.rect(0, 0, pageWidth, 32, 'F');
  doc.setFillColor(89, 99, 111);
  doc.rect(0, 32, pageWidth, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('KB SOPORTE TÉCNICO — INFORME DE INTERVENCIÓN', 16, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(40, 214, 191);
  doc.text(`Referencia: ${report.reference} · KB Taller Creativo`, 16, 23);

  let y = 46;
  const rows: Array<[string, string]> = [
    ['Cliente:', report.clientName],
    ['Servicio:', report.serviceType],
    ['Equipo / Entorno:', report.deviceInfo || 'No especificado'],
    ['Estado actual:', report.status.toUpperCase()],
    ['Prioridad:', report.priority.toUpperCase()],
    ['Responsable técnico:', report.assignedTo || 'Equipo KB Soporte'],
    ['Horas registradas:', `${report.hoursLogged || 0} h`],
    ['Garantía:', report.warrantyInfo || 'Garantía estándar KB Soporte'],
    ['Fecha de apertura:', new Date(report.createdAt).toLocaleString('es-ES')],
  ];

  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(23, 23, 23);
    doc.text(label, 16, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(70, 70, 70);
    doc.text(value, 65, y);
    y += 7;
  });

  y += 6;
  doc.setFillColor(247, 244, 238);
  doc.roundedRect(16, y, pageWidth - 32, 48, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(23, 23, 23);
  doc.text('Diagnóstico e Intervención Técnica', 20, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  const diagLines = doc.splitTextToSize(
    report.diagnosis || 'Diagnóstico en curso por el equipo técnico de KB Soporte.',
    pageWidth - 40
  );
  doc.text(diagLines, 20, y + 16);

  doc.save(`Informe-${report.reference}.pdf`);
}
