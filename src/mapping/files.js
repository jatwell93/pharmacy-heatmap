// Reading the two files a user can upload.
import * as XLSX from "xlsx";

export function readFile(file, method) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The selected file could not be read."));
    reader[method](file);
  });
}

export function decodeImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The file is not a valid PNG or JPEG image."));
    image.src = src;
  });
}

// Department names come from column A and sales from column C of the first worksheet.
export function parseSalesWorkbook(buffer) {
  const workbook = XLSX.read(new Uint8Array(buffer), { type: "array" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!firstSheet) throw new Error("The workbook has no readable worksheet.");
  const rows = XLSX.utils.sheet_to_json(firstSheet, { header: "A" });
  const salesByName = {};
  for (const row of rows.slice(1)) {
    const name = String(row.A ?? "").trim();
    if (!name) continue;
    const parsed = typeof row.C === "number" ? row.C : Number.parseFloat(String(row.C ?? "").replace(/[^0-9.-]+/g, ""));
    salesByName[name] = Number.isFinite(parsed) ? parsed : 0;
  }
  if (!Object.keys(salesByName).length) {
    throw new Error("No departments were found. Put department names in column A and sales in column C.");
  }
  return salesByName;
}
