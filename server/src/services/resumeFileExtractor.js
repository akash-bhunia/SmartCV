import path from "node:path";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { AppError } from "../utils/AppError.js";

export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Map([
  [".pdf", "pdf"],
  [".docx", "docx"],
]);

const ALLOWED_MIME_TYPES = new Map([
  ["application/pdf", "pdf"],
  [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "docx",
  ],
]);

const normalizeExtractedText = (raw) => {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

const hasPdfSignature = (buffer) =>
  Buffer.isBuffer(buffer) &&
  buffer.length >= 5 &&
  buffer.subarray(0, 5).toString("latin1") === "%PDF-";

const hasZipSignature = (buffer) =>
  Buffer.isBuffer(buffer) &&
  buffer.length >= 2 &&
  buffer[0] === 0x50 &&
  buffer[1] === 0x4b;

const extractPdfText = async (buffer) => {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result?.text || "";
  } finally {
    await parser.destroy().catch(() => {});
  }
};

const extractDocxText = async (buffer) => {
  const result = await mammoth.extractRawText({ buffer });
  return result?.value || "";
};

export const extractResumeTextFromUpload = async (file) => {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new AppError("Please choose a non-empty PDF or DOCX file.", 400);
  }

  if (file.buffer.length > MAX_RESUME_FILE_BYTES) {
    throw new AppError("Resume file exceeds the 5 MB size limit.", 400);
  }

  const originalName =
    path.basename(String(file.originalname || "resume").trim()) || "resume";
  const ext = path.extname(originalName).toLowerCase();
  const mime = String(file.mimetype || "")
    .toLowerCase()
    .trim();

  const extFormat = ALLOWED_EXTENSIONS.get(ext);
  const mimeFormat = ALLOWED_MIME_TYPES.get(mime);

  if (
    !extFormat ||
    (mime &&
      mime !== "application/octet-stream" &&
      (!mimeFormat || mimeFormat !== extFormat))
  ) {
    throw new AppError(
      "Unsupported file format. Please upload a valid .pdf or .docx resume.",
      400,
    );
  }

  const format = extFormat;

  if (format === "pdf" && !hasPdfSignature(file.buffer)) {
    throw new AppError("Invalid PDF file signature.", 400);
  }

  if (format === "docx" && !hasZipSignature(file.buffer)) {
    throw new AppError("Invalid DOCX file archive.", 400);
  }

  let extractedRaw = "";

  try {
    extractedRaw =
      format === "pdf"
        ? await extractPdfText(file.buffer)
        : await extractDocxText(file.buffer);
  } catch {
    throw new AppError(
      `Could not read text from the ${format.toUpperCase()} file. Ensure it is not password-protected or corrupted.`,
      400,
    );
  }

  const text = normalizeExtractedText(extractedRaw);
  if (!text) {
    throw new AppError(
      "No readable text could be extracted from this file. If it is a scanned image PDF, export text or use a saved resume.",
      400,
    );
  }

  return {
    fileName: originalName,
    format,
    sizeBytes: file.buffer.length,
    characterCount: text.length,
    text,
  };
};
