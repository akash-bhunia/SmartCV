// Pure client-side PDF 1.4 generator with automatic multi-page pagination
// and word wrapping (A4 portrait: 595.28 x 841.89 pt).

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 64;
const MARGIN_TOP = 68;
const MARGIN_BOTTOM = 68;
const USABLE_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const BODY_FONT_SIZE = 11;
const BODY_LINE_HEIGHT = 16.5;
const PARAGRAPH_GAP = 10;
const HEADER_FONT_SIZE = 16;
const SUBHEADER_FONT_SIZE = 10.5;

function toPdfAscii(input = "") {
  const normalized = String(input)
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "-");

  let result = "";
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i);
    if (code === 10 || (code >= 32 && code <= 126)) {
      result += normalized[i];
    } else if (code >= 160 && code <= 255) {
      result += normalized[i];
    } else {
      result += " ";
    }
  }
  return result;
}

function escapePdfText(text = "") {
  return toPdfAscii(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function estimateTextWidth(text, fontSize) {
  return toPdfAscii(text).length * fontSize * 0.48;
}

function wrapParagraph(paragraph, fontSize, maxWidth) {
  const clean = paragraph.trim();
  if (!clean) return [];

  const words = clean.split(/\s+/);
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize) <= maxWidth || !currentLine) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function buildPdfDocument({ letterText, companyName = "", jobTitle = "" }) {
  const pages = [];
  let currentOps = [];
  let y = PAGE_HEIGHT - MARGIN_TOP;

  const startNewPage = () => {
    if (currentOps.length > 0) {
      pages.push(currentOps.join("\n"));
    }
    currentOps = [];
    y = PAGE_HEIGHT - MARGIN_TOP;
  };

  const ensureSpace = (neededHeight) => {
    if (y - neededHeight < MARGIN_BOTTOM) {
      startNewPage();
    }
  };

  ensureSpace(HEADER_FONT_SIZE + 12);
  currentOps.push("BT");
  currentOps.push(`/F2 ${HEADER_FONT_SIZE} Tf`);
  currentOps.push(`${MARGIN_X} ${y.toFixed(2)} Td`);
  currentOps.push(`(${escapePdfText("Cover Letter")}) Tj`);
  currentOps.push("ET");
  y -= HEADER_FONT_SIZE + 6;

  const roleCompanyMeta = [jobTitle?.trim(), companyName?.trim()]
    .filter(Boolean)
    .join(" - ");

  if (roleCompanyMeta) {
    ensureSpace(SUBHEADER_FONT_SIZE + 14);
    currentOps.push("BT");
    currentOps.push(`/F1 ${SUBHEADER_FONT_SIZE} Tf`);
    currentOps.push(`0.35 0.38 0.44 rg`);
    currentOps.push(`${MARGIN_X} ${y.toFixed(2)} Td`);
    currentOps.push(`(${escapePdfText(roleCompanyMeta)}) Tj`);
    currentOps.push("0 0 0 rg");
    currentOps.push("ET");
    y -= SUBHEADER_FONT_SIZE + 14;
  } else {
    y -= 10;
  }

  const normalizedText = toPdfAscii(letterText);
  const rawParagraphs = normalizedText.split(/\n\s*\n/);

  for (const rawPara of rawParagraphs) {
    const innerLines = rawPara.split("\n");
    const wrappedLines = [];

    for (const inner of innerLines) {
      const trimmed = inner.trim();
      if (!trimmed) continue;
      wrappedLines.push(
        ...wrapParagraph(trimmed, BODY_FONT_SIZE, USABLE_WIDTH),
      );
    }

    if (wrappedLines.length === 0) continue;

    for (const line of wrappedLines) {
      ensureSpace(BODY_LINE_HEIGHT);
      currentOps.push("BT");
      currentOps.push(`/F1 ${BODY_FONT_SIZE} Tf`);
      currentOps.push(`0.08 0.10 0.14 rg`);
      currentOps.push(`${MARGIN_X} ${y.toFixed(2)} Td`);
      currentOps.push(`(${escapePdfText(line)}) Tj`);
      currentOps.push("ET");
      y -= BODY_LINE_HEIGHT;
    }

    y -= PARAGRAPH_GAP;
  }

  if (currentOps.length > 0 || pages.length === 0) {
    pages.push(currentOps.join("\n"));
  }

  const objects = new Map();
  const pageObjectIds = [];

  for (let i = 0; i < pages.length; i += 1) {
    const pageObjId = 5 + i * 2;
    const contentObjId = 6 + i * 2;
    pageObjectIds.push(pageObjId);

    const streamContent = pages[i];
    const byteLength = new TextEncoder().encode(streamContent).length;

    objects.set(
      contentObjId,
      `<< /Length ${byteLength} >>\nstream\n${streamContent}\nendstream`,
    );

    objects.set(
      pageObjId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH.toFixed(2)} ${PAGE_HEIGHT.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`,
    );
  }

  objects.set(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objects.set(
    2,
    `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageObjectIds.length} >>`,
  );
  objects.set(
    3,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  );
  objects.set(
    4,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  );

  const totalObjects = 4 + pages.length * 2;
  const encoder = new TextEncoder();
  let body = "%PDF-1.4\n";
  const offsets = new Array(totalObjects + 1).fill(0);

  for (let objId = 1; objId <= totalObjects; objId += 1) {
    offsets[objId] = encoder.encode(body).length;
    body += `${objId} 0 obj\n${objects.get(objId)}\nendobj\n`;
  }

  const xrefStart = encoder.encode(body).length;
  let xref = `xref\n0 ${totalObjects + 1}\n`;
  xref += "0000000000 65535 f \n";
  for (let objId = 1; objId <= totalObjects; objId += 1) {
    xref += `${String(offsets[objId]).padStart(10, "0")} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return encoder.encode(body + xref + trailer);
}

export function sanitizePdfFilename(rawName = "Akash-Bhunia-Cover-Letter.pdf") {
  const cleaned = String(rawName || "")
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!cleaned) return "Akash-Bhunia-Cover-Letter.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export function exportCoverLetterToPdf({
  letterText,
  companyName = "",
  jobTitle = "",
  fileName = "Akash-Bhunia-Cover-Letter.pdf",
}) {
  const content = String(letterText || "").trim();
  if (!content) {
    throw new Error("No cover letter content available to export.");
  }

  const pdfBytes = buildPdfDocument({
    letterText: content,
    companyName,
    jobTitle,
  });

  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const safeName = sanitizePdfFilename(fileName);

  const link = document.createElement("a");
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return safeName;
}
