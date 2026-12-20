"use client";

/**
 * Client-side export helpers for dashboard data.
 * PDF: jsPDF + jspdf-autotable. Excel: SheetJS (xlsx).
 */

const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
};

/** Medicines / products list → PDF */
export async function exportMedicinesPdf(rows, { categoryName = () => "" } = {}) {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(16);
  doc.setTextColor(15, 118, 110);
  doc.text("Shah Clinic & Medical Store", 40, 40);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Products / Medicines List — ${new Date().toLocaleString("en-PK")}`, 40, 58);
  doc.text(`Total items: ${rows.length}`, pageWidth - 40, 58, { align: "right" });

  const totalStockValue = rows.reduce((s, m) => s + Number(m.price || 0) * Number(m.quantity || 0), 0);

  autoTable(doc, {
    startY: 72,
    head: [["ID", "Medicine", "Category", "SKU", "Price (Rs.)", "Cost (Rs.)", "Qty", "Stock Value (Rs.)", "Expiry"]],
    body: rows.map((m) => [
      m.id || "",
      m.name || "",
      categoryName(m) || m.categoryId || "",
      m.sku || "",
      Number(m.price || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 }),
      Number(m.cost || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 }),
      String(Number(m.quantity || 0)),
      (Number(m.price || 0) * Number(m.quantity || 0)).toLocaleString("en-PK", { maximumFractionDigits: 2 }),
      m.expiry || "—",
    ]),
    styles: { fontSize: 8, cellPadding: 4, textColor: [30, 41, 59] },
    headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 40, right: 40 },
  });

  const finalY = (doc.lastAutoTable?.finalY || 120) + 18;
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total stock value: Rs. ${totalStockValue.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`,
    pageWidth - 40,
    finalY,
    { align: "right" }
  );

  doc.save(`shah-clinic-products-${stamp()}.pdf`);
}

/** Medicines / products list → Excel (.xlsx) */
export async function exportMedicinesExcel(rows, { categoryName = () => "" } = {}) {
  const XLSX = await import("xlsx");

  const data = rows.map((m) => ({
    ID: m.id || "",
    Medicine: m.name || "",
    "Category ID": m.categoryId || "",
    Category: categoryName(m) || "",
    SKU: m.sku || "",
    "Price (Rs.)": Number(m.price || 0),
    "Cost (Rs.)": Number(m.cost || 0),
    Quantity: Number(m.quantity || 0),
    "Stock Value (Rs.)": Number(m.price || 0) * Number(m.quantity || 0),
    Expiry: m.expiry || "—",
    Detail: m.detail || "",
  }));

  const ws = XLSX.utils.json_to_sheet(data, {
    header: ["ID", "Medicine", "Category ID", "Category", "SKU", "Price (Rs.)", "Cost (Rs.)", "Quantity", "Stock Value (Rs.)", "Expiry", "Detail"],
  });
  ws["!cols"] = [
    { wch: 10 }, { wch: 34 }, { wch: 11 }, { wch: 22 }, { wch: 15 },
    { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 16 }, { wch: 10 }, { wch: 44 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Products");
  XLSX.writeFile(wb, `shah-clinic-products-${stamp()}.xlsx`);
}
