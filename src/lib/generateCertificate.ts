import jsPDF from "jspdf";

interface CertificateData {
  userName: string;
  examTitle: string;
  language: string;
  score: number;
  date: string;
  difficulty: string;
}

export const generateCertificatePDF = (data: CertificateData) => {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Background
  doc.setFillColor(15, 15, 25);
  doc.rect(0, 0, w, h, "F");

  // Border
  doc.setDrawColor(0, 230, 180);
  doc.setLineWidth(1.5);
  doc.roundedRect(10, 10, w - 20, h - 20, 4, 4, "S");
  doc.setDrawColor(0, 230, 180);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, 14, w - 28, h - 28, 3, 3, "S");

  // Shield icon placeholder
  doc.setFillColor(0, 230, 180);
  doc.circle(w / 2, 38, 8, "F");
  doc.setFontSize(14);
  doc.setTextColor(15, 15, 25);
  doc.text("✓", w / 2, 41, { align: "center" });

  // Title
  doc.setFontSize(32);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("CERTIFICATE OF COMPLETION", w / 2, 62, { align: "center" });

  // Decorative line
  doc.setDrawColor(0, 230, 180);
  doc.setLineWidth(0.8);
  doc.line(w / 2 - 60, 68, w / 2 + 60, 68);

  // "This certifies that"
  doc.setFontSize(12);
  doc.setTextColor(160, 160, 180);
  doc.setFont("helvetica", "normal");
  doc.text("This certifies that", w / 2, 80, { align: "center" });

  // User name
  doc.setFontSize(28);
  doc.setTextColor(0, 230, 180);
  doc.setFont("helvetica", "bold");
  doc.text(data.userName, w / 2, 94, { align: "center" });

  // "has successfully completed"
  doc.setFontSize(12);
  doc.setTextColor(160, 160, 180);
  doc.setFont("helvetica", "normal");
  doc.text("has successfully completed the certification exam", w / 2, 106, { align: "center" });

  // Exam title
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text(data.examTitle, w / 2, 120, { align: "center" });

  // Details row
  doc.setFontSize(11);
  doc.setTextColor(160, 160, 180);
  doc.setFont("helvetica", "normal");
  const details = `${data.language}  •  ${data.difficulty.charAt(0).toUpperCase() + data.difficulty.slice(1)}  •  Score: ${data.score}%`;
  doc.text(details, w / 2, 132, { align: "center" });

  // Date
  doc.setFontSize(10);
  doc.text(`Issued: ${data.date}`, w / 2, 142, { align: "center" });

  // Platform branding
  doc.setFontSize(14);
  doc.setTextColor(0, 230, 180);
  doc.setFont("helvetica", "bold");
  doc.text("⚔ CodeWarrior", w / 2, 162, { align: "center" });

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 120);
  doc.setFont("helvetica", "normal");
  doc.text("Gamified Coding Education Platform", w / 2, 168, { align: "center" });

  // Credential ID
  const credId = `CW-${Date.now().toString(36).toUpperCase()}`;
  doc.setFontSize(7);
  doc.setTextColor(80, 80, 100);
  doc.text(`Credential ID: ${credId}`, w / 2, 180, { align: "center" });

  // Download
  doc.save(`CodeWarrior-${data.examTitle.replace(/\s+/g, "-")}-Certificate.pdf`);
};
