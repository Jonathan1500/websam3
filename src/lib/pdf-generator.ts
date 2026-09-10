import jsPDF from "jspdf";

export interface QuotePDFItem {
  description: string;
  hours: number;
  rate: number;
  amount: number;
}

export interface QuotePDFData {
  quote_number: string;
  date: string;
  client_name: string;
  client_company?: string;
  client_email: string;
  project_description: string;
  items: QuotePDFItem[];
  subtotal: number;
  discount: number;
  total: number;
  estimated_hours_min: number;
  estimated_hours_max: number;
  valid_until: string;
  notes?: string;
  designUrl?: string;
}

const COLORS = {
  primary: [10, 10, 10] as [number, number, number],
  muted: [115, 115, 115] as [number, number, number],
  accent: [229, 229, 229] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  lightGray: [245, 245, 245] as [number, number, number],
};

function drawLine(
  doc: jsPDF,
  x1: number,
  y: number,
  x2: number,
  color: [number, number, number] = COLORS.accent,
  width: number = 0.5
) {
  doc.setDrawColor(...color);
  doc.setLineWidth(width);
  doc.line(x1, y, x2, y);
}

export async function generateQuotePDF(quote: QuotePDFData): Promise<jsPDF> {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // ─── Header ───
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.setTextColor(...COLORS.primary);
  doc.text("SamDevGT", margin, y + 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);
  doc.text("Full Stack Developer + AI Solutions", margin, y + 17);

  // ─── Divider ───
  y += 24;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 1);

  // ─── Quote Title ───
  y += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.primary);
  doc.text(`COTIZACION #${quote.quote_number}`, margin, y);

  // ─── Date and Validity ───
  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text(`Fecha: ${quote.date}`, margin, y);
  doc.text(`Valido hasta: ${quote.valid_until}`, pageWidth - margin, y, {
    align: "right",
  });

  // ─── Client Info ───
  y += 14;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 0.5);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.primary);
  doc.text("CLIENTE", margin, y);

  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.primary);
  doc.text(quote.client_name, margin, y);

  if (quote.client_company) {
    y += 6;
    doc.setTextColor(...COLORS.muted);
    doc.setFontSize(9);
    doc.text(quote.client_company, margin, y);
  }

  y += 6;
  doc.setTextColor(...COLORS.muted);
  doc.setFontSize(9);
  doc.text(quote.client_email, margin, y);

  // ─── Project Description ───
  y += 14;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 0.5);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.primary);
  doc.text("DESCRIPCION DEL PROYECTO", margin, y);

  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);

  const descLines = doc.splitTextToSize(quote.project_description, contentWidth);
  for (const line of descLines) {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, margin, y);
    y += 5;
  }

  // ─── Items Table ───
  y += 6;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 0.5);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.primary);
  doc.text("DETALLE", margin, y);

  y += 8;

  // Table header
  const colDesc = margin;
  const colHours = margin + 80;
  const colRate = margin + 110;
  const colAmount = pageWidth - margin;

  doc.setFillColor(...COLORS.lightGray);
  doc.rect(margin, y - 4, contentWidth, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text("Descripcion", colDesc + 2, y);
  doc.text("Horas", colHours, y, { align: "center" });
  doc.text("Tarifa", colRate, y, { align: "center" });
  doc.text("Monto", colAmount - 2, y, { align: "right" });

  y += 6;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 0.3);
  y += 5;

  // Table rows
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);

  for (const item of quote.items) {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }

    doc.text(item.description.substring(0, 45), colDesc + 2, y);
    doc.text(String(item.hours), colHours, y, { align: "center" });
    doc.text(`Q${item.rate.toFixed(2)}`, colRate, y, { align: "center" });
    doc.text(`Q${item.amount.toFixed(2)}`, colAmount - 2, y, { align: "right" });
    y += 7;
  }

  // ─── Summary ───
  y += 2;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 0.3);
  y += 8;

  const summaryX = margin + 110;
  const summaryValX = pageWidth - margin - 2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text("Subtotal", summaryX, y, { align: "left" });
  doc.text(`Q${quote.subtotal.toFixed(2)}`, summaryValX, y, { align: "right" });

  y += 7;
  if (quote.discount > 0) {
    doc.text("Descuento", summaryX, y, { align: "left" });
    doc.text(`-Q${quote.discount.toFixed(2)}`, summaryValX, y, { align: "right" });
    y += 7;
  }

  drawLine(doc, summaryX, y, pageWidth - margin, COLORS.accent, 0.3);
  y += 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.primary);
  doc.text("TOTAL", summaryX, y, { align: "left" });
  doc.text(`Q${quote.total.toFixed(2)}`, summaryValX, y, { align: "right" });

  // ─── Estimate Section ───
  y += 16;
  drawLine(doc, margin, y, pageWidth - margin, COLORS.accent, 0.5);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.primary);
  doc.text("ESTIMACION", margin, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    `Tiempo estimado: ${quote.estimated_hours_min} - ${quote.estimated_hours_max} horas`,
    margin,
    y
  );

  y += 7;
  doc.text(
    `Presupuesto estimado: Q${quote.subtotal.toFixed(2)} - Q${quote.total.toFixed(2)}`,
    margin,
    y
  );

  // ─── Notes ───
  if (quote.notes) {
    y += 12;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.primary);
    doc.text("NOTAS", margin, y);

    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);

    const noteLines = doc.splitTextToSize(quote.notes, contentWidth);
    for (const line of noteLines) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += 5;
    }
  }

  // ─── Design Preview ───
  if (quote.designUrl) {
    try {
      const res = await fetch(quote.designUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const base64 = Buffer.from(buf).toString("base64");

      // Detectar el formato REAL por magic bytes: el diseño puede ser PNG,
      // JPEG o WebP (declarar PNG para un JPEG/WebP rompe addImage).
      let format: "PNG" | "JPEG" | null = null;
      if (
        buf.length > 8 &&
        buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
      ) {
        format = "PNG";
      } else if (
        buf.length > 3 &&
        buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
      ) {
        format = "JPEG";
      }
      if (!format) {
        throw new Error("Formato de imagen no embebible (solo PNG/JPEG)");
      }
      const dataUrl = `data:image/${format.toLowerCase()};base64,${base64}`;

      // Add new page for design
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(...COLORS.primary);
      doc.text("DISEÑO DE REFERENCIA", margin, 20);

      // Preservar el aspect ratio real (antes se forzaba a 170x120mm y el
      // diseño de pantalla completa quedaba estirado/aplastado).
      const props = doc.getImageProperties(dataUrl);
      const maxImgWidth = contentWidth; // 170mm
      const maxImgHeight = 205; // deja espacio para el enlace y el footer
      const scale = Math.min(
        maxImgWidth / props.width,
        maxImgHeight / props.height
      );
      const imgWidth = props.width * scale;
      const imgHeight = props.height * scale;
      const imgX = (pageWidth - imgWidth) / 2; // centrado horizontal
      const imgY = 30;
      doc.addImage(dataUrl, format, imgX, imgY, imgWidth, imgHeight);

      y = imgY + imgHeight + 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.muted);
      const linkLines = doc.splitTextToSize(
        `Enlace: ${quote.designUrl}`,
        contentWidth
      );
      for (const line of linkLines) {
        if (y > 262) break; // no pisar el footer
        doc.text(line, margin, y);
        y += 5;
      }
    } catch (e) {
      console.error("Failed to embed design image:", e);
      // Fallback: just add link text
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(...COLORS.primary);
      doc.text("DISEÑO DE REFERENCIA", margin, 20);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.muted);
      doc.text(`Enlace: ${quote.designUrl}`, margin, 30);
    }
  }

  // ─── Footer Disclaimer ───
  const footerY = 270;
  drawLine(doc, margin, footerY - 5, pageWidth - margin, COLORS.accent, 0.3);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    "Esta es una estimacion preliminar. Los precios y tiempos pueden variar segun los requisitos finales del proyecto.",
    margin,
    footerY
  );

  // ─── Footer Bar ───
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 287, pageWidth, 10, "F");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.white);
  doc.text("www.samdevgt.com | SamDevGT", pageWidth / 2, 293, {
    align: "center",
  });

  return doc;
}
