import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";

// Types for export data
export interface StateGapData {
  rank: number;
  state: string;
  totalEnrolments: number;
  gapScore: number;
  severity: "Low" | "Medium" | "High";
}

export interface ReportMetadata {
  title: string;
  generatedAt: string;
  totalStates: number;
  totalEnrolments: number;
  highGapCount: number;
  avgGapScore: number;
}

// CSV Export
export function exportToCSV(data: StateGapData[], filename: string): void {
  const csvData = data.map((row) => ({
    Rank: row.rank,
    State: row.state,
    "Total Enrolments": row.totalEnrolments,
    "Gap Score": row.gapScore.toFixed(2),
    Severity: row.severity,
  }));

  const csv = Papa.unparse(csvData, {
    quotes: true,
    header: true,
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// PDF Export
export function exportToPDF(
  data: StateGapData[],
  metadata: ReportMetadata,
  filename: string
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("UIDAI Aadhaar Insight Platform", pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text(metadata.title, pageWidth / 2, 30, { align: "center" });

  // Metadata
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated: ${metadata.generatedAt}`, 14, 42);

  // Summary Box
  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(248, 249, 250);
  doc.roundedRect(14, 48, pageWidth - 28, 28, 2, 2, "FD");

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Summary Statistics", 20, 56);

  doc.setFont("helvetica", "normal");
  const summaryY = 64;
  const colWidth = (pageWidth - 28) / 4;
  
  doc.text(`Total States: ${metadata.totalStates}`, 20, summaryY);
  doc.text(`High Gap States: ${metadata.highGapCount}`, 20 + colWidth, summaryY);
  doc.text(`Avg Gap Score: ${metadata.avgGapScore.toFixed(1)}`, 20 + colWidth * 2, summaryY);
  doc.text(`Total Enrolments: ${metadata.totalEnrolments.toLocaleString()}`, 20 + colWidth * 3, summaryY);

  // Table
  autoTable(doc, {
    startY: 82,
    head: [["Rank", "State", "Total Enrolments", "Gap Score", "Severity"]],
    body: data.map((row) => [
      row.rank.toString(),
      row.state,
      row.totalEnrolments.toLocaleString(),
      row.gapScore.toFixed(2),
      row.severity,
    ]),
    theme: "striped",
    headStyles: {
      fillColor: [41, 98, 255],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8,
    },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      1: { cellWidth: 50 },
      2: { cellWidth: 35, halign: "right" },
      3: { cellWidth: 25, halign: "right" },
      4: { cellWidth: 25, halign: "center" },
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    didParseCell: (data) => {
      // Color code severity column
      if (data.column.index === 4 && data.section === "body") {
        const severity = data.cell.raw as string;
        if (severity === "High") {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = "bold";
        } else if (severity === "Medium") {
          data.cell.styles.textColor = [202, 138, 4];
        } else {
          data.cell.styles.textColor = [22, 163, 74];
        }
      }
    },
  });

  // Footer
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(
    "All analytics are performed on anonymised, aggregated data with no individual-level inference.",
    pageWidth / 2,
    finalY,
    { align: "center" }
  );

  // Page number
  const pageCount = doc.internal.pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  doc.save(`${filename}.pdf`);
}

// Generate detailed PDF report
export function generateDetailedReport(
  data: StateGapData[],
  metadata: ReportMetadata
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Title Page
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Aadhaar Insight Platform", pageWidth / 2, 60, { align: "center" });

  doc.setFontSize(18);
  doc.setFont("helvetica", "normal");
  doc.text("Enrolment Gap Analysis Report", pageWidth / 2, 75, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text("Government of India - UIDAI", pageWidth / 2, 90, { align: "center" });

  doc.setFontSize(10);
  doc.text(`Report Generated: ${metadata.generatedAt}`, pageWidth / 2, 110, { align: "center" });

  // Classification notice
  doc.setFillColor(255, 243, 205);
  doc.roundedRect(30, 130, pageWidth - 60, 20, 2, 2, "F");
  doc.setTextColor(133, 100, 4);
  doc.setFontSize(9);
  doc.text("OFFICIAL USE ONLY - AGGREGATED DATA", pageWidth / 2, 142, { align: "center" });

  // Executive Summary Page
  doc.addPage();
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Executive Summary", 14, 20);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  
  const highGapStates = data.filter(d => d.severity === "High");
  const mediumGapStates = data.filter(d => d.severity === "Medium");
  const lowGapStates = data.filter(d => d.severity === "Low");

  let y = 35;
  const lineHeight = 7;

  doc.text(`This report analyzes enrolment gaps across ${metadata.totalStates} states and union territories.`, 14, y);
  y += lineHeight * 2;

  doc.setFont("helvetica", "bold");
  doc.text("Key Findings:", 14, y);
  y += lineHeight;

  doc.setFont("helvetica", "normal");
  doc.text(`• ${highGapStates.length} states identified with HIGH gap severity (score > 70)`, 20, y);
  y += lineHeight;
  doc.text(`• ${mediumGapStates.length} states with MEDIUM gap severity (score 50-70)`, 20, y);
  y += lineHeight;
  doc.text(`• ${lowGapStates.length} states with LOW gap severity (score < 50)`, 20, y);
  y += lineHeight;
  doc.text(`• Average gap score across all states: ${metadata.avgGapScore.toFixed(1)}`, 20, y);
  y += lineHeight;
  doc.text(`• Total enrolments analyzed: ${metadata.totalEnrolments.toLocaleString()}`, 20, y);
  y += lineHeight * 2;

  // Priority Recommendations
  doc.setFont("helvetica", "bold");
  doc.text("Priority Recommendations:", 14, y);
  y += lineHeight;

  doc.setFont("helvetica", "normal");
  if (highGapStates.length > 0) {
    doc.text(`1. Immediate attention required for: ${highGapStates.slice(0, 5).map(s => s.state).join(", ")}`, 20, y);
    y += lineHeight;
  }
  doc.text("2. Deploy additional enrolment centres in high-gap regions", 20, y);
  y += lineHeight;
  doc.text("3. Conduct awareness campaigns in underserved areas", 20, y);
  y += lineHeight;
  doc.text("4. Monitor progress through monthly tracking", 20, y);

  // Data Table Page
  doc.addPage();
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("State-wise Enrolment Gap Analysis", 14, 20);

  autoTable(doc, {
    startY: 30,
    head: [["Rank", "State", "Enrolments", "Gap Score", "Severity"]],
    body: data.map((row) => [
      row.rank.toString(),
      row.state,
      row.totalEnrolments.toLocaleString(),
      row.gapScore.toFixed(2),
      row.severity,
    ]),
    theme: "grid",
    headStyles: {
      fillColor: [41, 98, 255],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8,
    },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      1: { cellWidth: 55 },
      2: { cellWidth: 30, halign: "right" },
      3: { cellWidth: 25, halign: "right" },
      4: { cellWidth: 25, halign: "center" },
    },
    didParseCell: (data) => {
      if (data.column.index === 4 && data.section === "body") {
        const severity = data.cell.raw as string;
        if (severity === "High") {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = "bold";
        } else if (severity === "Medium") {
          data.cell.styles.textColor = [202, 138, 4];
        } else {
          data.cell.styles.textColor = [22, 163, 74];
        }
      }
    },
  });

  // Add page numbers
  const pageCount = doc.internal.pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
    doc.text(
      "Confidential - UIDAI Internal Use",
      pageWidth - 14,
      pageHeight - 10,
      { align: "right" }
    );
  }

  doc.save("uidai-enrolment-gap-detailed-report.pdf");
}
