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
  ink: [24, 24, 27] as [number, number, number], // zinc-900
  body: [63, 63, 70] as [number, number, number], // zinc-700
  muted: [113, 113, 122] as [number, number, number], // zinc-500
  faint: [161, 161, 170] as [number, number, number], // zinc-400
  line: [228, 228, 231] as [number, number, number], // zinc-200
  surface: [244, 244, 245] as [number, number, number], // zinc-100
  deep: [250, 250, 250] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  primary: [109, 40, 217] as [number, number, number], // violet-700
  primarySoft: [237, 233, 254] as [number, number, number], // violet-100
};

const FONT = "helvetica";

/** Envuelve texto y lo dibuja línea a línea, paginando si hace falta. */
function drawWrapped(
  doc: jsPDF,
  text: string,
  x: number,
  yRef: { value: number },
  maxWidth: number,
  lineHeight: number,
  opts?: { bottomLimit?: number; color?: [number, number, number] }
) {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  const bottom = opts?.bottomLimit ?? 268;
  doc.setTextColor(...(opts?.color ?? COLORS.body));
  for (const line of lines) {
    if (yRef.value > bottom) {
      doc.addPage();
      yRef.value = 24;
    }
    doc.text(line, x, yRef.value);
    yRef.value += lineHeight;
  }
}

/** Recorta el texto a N líneas como máximo, agregando "…" si se pasa. */
function clampLines(doc: jsPDF, text: string, maxLines: number, maxWidth: number): string {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  if (lines.length <= maxLines) return text;
  return lines.slice(0, maxLines).join(" ").replace(/[^\s]+$/, "") + "…";
}

/**
 * Re-encode de la imagen del diseño a JPEG de peso controlado con sharp:
 * - limita el ancho a ~1100px (suficiente nítido a 170mm)
 * - calidad 72, progresivo, chroma 4:2:0
 * Es lo que más pesa en el PDF: sin esto, un PNG de Stitch puede superar 1-3MB.
 * Devuelve el buffer JPEG o null si no se pudo procesar (fallback: original).
 */
async function compressDesignImage(imageUrl: string): Promise<{
  buffer: Buffer;
  width: number;
  height: number;
} | null> {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return null;
    const raw = Buffer.from(await res.arrayBuffer());

    const sharp = (await import("sharp")).default;
    const pipeline = sharp(raw, { failOn: "none" }).rotate();
    const meta = await pipeline.metadata();
    const targetWidth = Math.min(meta.width ?? 1100, 1100);

    const out = await pipeline
      .resize({ width: targetWidth, withoutEnlargement: true })
      .jpeg({ quality: 72, progressive: true, chromaSubsampling: "4:2:0" })
      .toBuffer({ resolveWithObject: true });

    if (!out.data || out.data.length === 0) return null;
    return { buffer: out.data, width: out.info.width, height: out.info.height };
  } catch (e) {
    console.error("[pdf-generator] compressDesignImage falló:", e);
    return null;
  }
}

function money(n: number): string {
  return `Q${n.toLocaleString("es-GT", { maximumFractionDigits: 2 })}`;
}

export async function generateQuotePDF(quote: QuotePDFData): Promise<jsPDF> {
  const doc = new jsPDF("p", "mm", "a4", true); // true => compress: streams comprimidos
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const footerTop = pageHeight - 22; // y donde empieza la zona del footer
  let y = 0;

  const drawFooter = (currentPage: number, totalPages: number) => {
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.4);
    doc.line(margin, footerTop, pageWidth - margin, footerTop);

    doc.setFont(FONT, "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(
      "SamDevGT · Desarrollo web Full Stack · Guatemala",
      margin,
      footerTop + 6
    );
    doc.text(
      `Página ${currentPage} de ${totalPages}`,
      pageWidth - margin,
      footerTop + 6,
      { align: "right" }
    );
    doc.setFontSize(6.5);
    doc.setTextColor(...COLORS.faint);
    doc.text(
      "Estimación preliminar: precios y tiempos pueden variar según los requisitos finales.",
      margin,
      footerTop + 11
    );
  };

  const stampFooters = () => {
    const total = doc.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
      doc.setPage(i);
      drawFooter(i, total);
    }
  };

  // ══════════════════════════════════════════════════════════
  // Banda lateral de acento + encabezado
  // ══════════════════════════════════════════════════════════
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, 4, pageHeight, "F");

  y = 22;
  doc.setFont(FONT, "bold");
  doc.setFontSize(17);
  doc.setTextColor(...COLORS.ink);
  doc.text("SamDevGT", margin + 4, y);

  doc.setFont(FONT, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text("Full Stack Developer + AI Solutions", margin + 4, y + 5.5);

  // Etiqueta de la cotización a la derecha
  doc.setFont(FONT, "bold");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  doc.text(`COTIZACIÓN #${quote.quote_number}`, pageWidth - margin, y, {
    align: "right",
  });
  doc.setFont(FONT, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(quote.date, pageWidth - margin, y + 5.5, { align: "right" });

  y += 12;
  doc.setDrawColor(...COLORS.line);
  doc.setLineWidth(0.6);
  doc.line(margin + 4, y, pageWidth - margin, y);

  // ══════════════════════════════════════════════════════════
  // Título del proyecto + cliente, dos columnas
  // ══════════════════════════════════════════════════════════
  y += 11;
  const colW = (contentWidth - 4) / 2;

  // Columna izquierda: cliente
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.primary);
  doc.text("PREPARADA PARA", margin + 4, y);

  y += 6;
  doc.setFont(FONT, "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.ink);
  doc.text(quote.client_name, margin + 4, y, { maxWidth: colW - 8 });

  let clientY = y + 5.5;
  doc.setFont(FONT, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.body);
  if (quote.client_company) {
    doc.text(quote.client_company, margin + 4, clientY, { maxWidth: colW - 8 });
    clientY += 4.5;
  }
  doc.setTextColor(...COLORS.muted);
  doc.text(quote.client_email, margin + 4, clientY, { maxWidth: colW - 8 });

  // Columna derecha: validez
  const rightX = margin + 4 + colW;
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.primary);
  doc.text("VÁLIDA HASTA", rightX, y - 6);
  doc.setFont(FONT, "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.ink);
  doc.text(quote.valid_until, rightX, y, { align: "left", maxWidth: colW - 4 });

  y = Math.max(clientY, y) + 4;
  doc.setDrawColor(...COLORS.line);
  doc.setLineWidth(0.4);
  doc.line(margin + 4, y, pageWidth - margin, y);

  // ══════════════════════════════════════════════════════════
  // Tarjeta de total (hero del documento)
  // ══════════════════════════════════════════════════════════
  y += 8;
  const cardH = 24;
  doc.setFillColor(...COLORS.deep);
  doc.roundedRect(margin + 4, y, contentWidth, cardH, 2.5, 2.5, "F");
  doc.setFillColor(...COLORS.primarySoft);
  doc.roundedRect(margin + 4, y, 2.2, cardH, 1, 1, "F");

  const cardTextX = margin + 12;
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.muted);
  doc.text("INVERSIÓN ESTIMADA DEL PROYECTO", cardTextX, y + 8);

  doc.setFont(FONT, "bold");
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.ink);
  doc.text(money(quote.total), cardTextX, y + 17);

  // Desglose rápido a la derecha de la tarjeta
  const cardRightX = pageWidth - margin - 10;
  doc.setFont(FONT, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.body);
  doc.text(
    `${quote.estimated_hours_min}–${quote.estimated_hours_max} horas estimadas`,
    cardRightX,
    y + 9,
    { align: "right" }
  );
  doc.setTextColor(...COLORS.muted);
  doc.setFontSize(8);
  doc.text(
    quote.discount > 0
      ? `Subtotal ${money(quote.subtotal)} · Descuento -${money(quote.discount)}`
      : `Subtotal ${money(quote.subtotal)}`,
    cardRightX,
    y + 16,
    { align: "right" }
  );

  y += cardH + 10;

  // ══════════════════════════════════════════════════════════
  // Descripción del proyecto
  // ══════════════════════════════════════════════════════════
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.primary);
  doc.text("DESCRIPCIÓN DEL PROYECTO", margin + 4, y);

  y += 5.5;
  const yRef = { value: y };
  drawWrapped(doc, quote.project_description, margin + 4, yRef, contentWidth - 4, 4.6, {
    bottomLimit: footerTop - 6,
    color: COLORS.body,
  });
  y = yRef.value + 4;

  // ══════════════════════════════════════════════════════════
  // Tabla de partidas
  // ══════════════════════════════════════════════════════════
  if (y > footerTop - 40) {
    doc.addPage();
    y = 24;
  }
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.primary);
  doc.text("DETALLE DE PARTIDAS", margin + 4, y);

  y += 5;
  const descX = margin + 8;
  const hoursX = margin + 4 + contentWidth * 0.58;
  const rateX = margin + 4 + contentWidth * 0.72;
  const amountX = pageWidth - margin - 4;

  // Encabezado de tabla
  doc.setFillColor(...COLORS.surface);
  doc.roundedRect(margin + 4, y - 3.5, contentWidth, 7.5, 1.5, 1.5, "F");
  doc.setFont(FONT, "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.muted);
  doc.text("CONCEPTO", descX, y + 1.5);
  doc.text("HORAS", hoursX, y + 1.5, { align: "center" });
  doc.text("TARIFA", rateX, y + 1.5, { align: "center" });
  doc.text("IMPORTE", amountX, y + 1.5, { align: "right" });
  y += 9.5;

  doc.setFont(FONT, "normal");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.ink);
  for (const item of quote.items) {
    if (y > footerTop - 14) {
      doc.addPage();
      y = 24;
    }
    const rowLines = doc.splitTextToSize(
      item.description,
      contentWidth * 0.52
    ) as string[];
    const rowH = Math.max(6, rowLines.length * 4.4 + 2.5);
    doc.text(rowLines, descX, y, { maxWidth: contentWidth * 0.52 });
    doc.setFont(FONT, "normal");
    doc.setFontSize(9);
    doc.text(String(item.hours), hoursX, y, { align: "center" });
    doc.text(money(item.rate), rateX, y, { align: "center" });
    doc.setFont(FONT, "bold");
    doc.text(money(item.amount), amountX, y, { align: "right" });
    doc.setFont(FONT, "normal");
    y += rowH;
    doc.setDrawColor(...COLORS.line);
    doc.setLineWidth(0.3);
    doc.line(margin + 4, y - 2, pageWidth - margin - 4, y - 2);
    y += 1.5;
  }

  // Totales
  const totalsX = margin + 4 + contentWidth * 0.55;
  doc.setFont(FONT, "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text("Subtotal", totalsX, y);
  doc.text(money(quote.subtotal), amountX, y, { align: "right" });
  y += 5.5;
  if (quote.discount > 0) {
    doc.text("Descuento", totalsX, y);
    doc.text(`-${money(quote.discount)}`, amountX, y, { align: "right" });
    y += 5.5;
  }
  doc.setDrawColor(...COLORS.ink);
  doc.setLineWidth(0.5);
  doc.line(totalsX, y, amountX, y);
  y += 6.5;
  doc.setFont(FONT, "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.ink);
  doc.text("TOTAL", totalsX, y);
  doc.text(money(quote.total), amountX, y, { align: "right" });
  y += 8;

  // ══════════════════════════════════════════════════════════
  // Notas (recortadas para no romper la diagramación)
  // ══════════════════════════════════════════════════════════
  if (quote.notes) {
    if (y > footerTop - 30) {
      doc.addPage();
      y = 24;
    }
    doc.setFont(FONT, "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.primary);
    doc.text("NOTAS", margin + 4, y);
    y += 5.5;
    const notesClamped = clampLines(doc, quote.notes, 8, contentWidth - 4);
    const notesRef = { value: y };
    drawWrapped(doc, notesClamped, margin + 4, notesRef, contentWidth - 4, 4.4, {
      bottomLimit: footerTop - 6,
      color: COLORS.muted,
    });
    y = notesRef.value + 4;
  }

  // ══════════════════════════════════════════════════════════
  // Diseño de referencia (página propia, imagen comprimida)
  // ══════════════════════════════════════════════════════════
  if (quote.designUrl) {
    const design = await compressDesignImage(quote.designUrl);
    if (design) {
      doc.addPage();
      y = 20;

      doc.setFont(FONT, "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.primary);
      doc.text("DISEÑO DE REFERENCIA · BORRADOR IA", margin + 4, y);
      y += 5;
      doc.setFont(FONT, "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.muted);
      doc.text(
        "Generado con IA como inspiración visual; el diseño final se adapta contigo.",
        margin + 4,
        y
      );

      const props = doc.getImageProperties(design.buffer);
      const maxImgWidth = contentWidth;
      const maxImgHeight = footerTop - 36;
      const scale = Math.min(
        maxImgWidth / props.width,
        maxImgHeight / props.height
      );
      const imgWidth = props.width * scale;
      const imgHeight = props.height * scale;
      const imgX = (pageWidth - imgWidth) / 2;
      const imgY = y + 4;

      // Marco fino alrededor del diseño
      doc.setFillColor(...COLORS.white);
      doc.roundedRect(
        imgX - 1.5,
        imgY - 1.5,
        imgWidth + 3,
        imgHeight + 3,
        1.5,
        1.5,
        "S"
      );
      doc.addImage(design.buffer, "JPEG", imgX, imgY, imgWidth, imgHeight);

      // Enlace clicable al final
      const linkY = Math.min(imgY + imgHeight + 7, footerTop - 3);
      doc.setFont(FONT, "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.primary);
      const linkLabel = "Ver diseño en línea →";
      doc.textWithLink(linkLabel, margin + 4, linkY, {
        url: quote.designUrl,
      });
    } else {
      // No se pudo procesar la imagen: página con enlace
      doc.addPage();
      doc.setFont(FONT, "bold");
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.ink);
      doc.text("Diseño de referencia", margin + 4, 30);
      doc.setFont(FONT, "normal");
      doc.setFontSize(9);
      doc.setTextColor(...COLORS.primary);
      doc.textWithLink("Ver diseño en línea →", margin + 4, 38, {
        url: quote.designUrl,
      });
    }
  }

  stampFooters();
  return doc;
}
