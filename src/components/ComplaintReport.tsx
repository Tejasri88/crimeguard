import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download, Printer } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ComplaintReportProps {
  complaintId: string;
  title: string;
  category: string;
  priority: string;
  description: string;
  location: string;
  coordinates: { lat: number; lng: number } | null;
  files: { name: string; type: string; preview?: string }[];
  citizenInfo?: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
  };
}

export default function ComplaintReport({
  complaintId,
  title,
  category,
  priority,
  description,
  location,
  coordinates,
  files,
  citizenInfo,
}: ComplaintReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const verificationUrl = `${window.location.origin}/verify-complaint/${complaintId}`;
  const submissionDate = new Date().toLocaleString("en-IN", {
    dateStyle: "full",
    timeStyle: "short",
  });

  const handlePrint = () => {
    const printContent = reportRef.current;
    if (!printContent) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>Complaint Report ${complaintId}</title>
      <style>
        body{font-family:'Inter',Arial,sans-serif;color:#1a1a2e;margin:0;padding:40px}
        .header{text-align:center;border-bottom:3px solid #0891b2;padding-bottom:16px;margin-bottom:24px}
        .header h1{font-size:18px;margin:4px 0;color:#0891b2}
        .header h2{font-size:14px;margin:4px 0;color:#444}
        .section{margin-bottom:20px}
        .section h3{font-size:14px;color:#0891b2;border-bottom:1px solid #e0e0e0;padding-bottom:4px;margin-bottom:8px}
        table{width:100%;border-collapse:collapse;font-size:12px}
        td{padding:6px 8px;border:1px solid #e0e0e0}
        td:first-child{font-weight:600;width:160px;background:#f8fafc}
        .qr-section{text-align:center;margin-top:30px;padding-top:16px;border-top:2px solid #0891b2}
        .qr-section p{font-size:10px;color:#666;margin-top:8px}
        .footer{text-align:center;font-size:10px;color:#888;margin-top:30px;border-top:1px solid #e0e0e0;padding-top:12px}
      </style></head><body>${printContent.innerHTML}</body></html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(8, 145, 178);
    doc.rect(0, 0, pageWidth, 36, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text("Smart Police Complaint & Crime Management System", pageWidth / 2, 12, { align: "center" });
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Official Complaint Report", pageWidth / 2, 22, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`ID: ${complaintId}  |  Date: ${submissionDate}`, pageWidth / 2, 30, { align: "center" });

    let y = 44;

    // Citizen Information
    doc.setTextColor(8, 145, 178);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Citizen Information", 14, y);
    y += 2;
    autoTable(doc, {
      startY: y,
      theme: "grid",
      headStyles: { fillColor: [8, 145, 178] },
      body: [
        ["Full Name", citizenInfo?.name || "N/A"],
        ["Phone Number", citizenInfo?.phone || "N/A"],
        ["Email Address", citizenInfo?.email || "N/A"],
        ["Address", citizenInfo?.address || "N/A"],
      ],
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } },
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 10;

    // Complaint Details
    doc.setTextColor(8, 145, 178);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Complaint Details", 14, y);
    y += 2;
    autoTable(doc, {
      startY: y,
      theme: "grid",
      headStyles: { fillColor: [8, 145, 178] },
      body: [
        ["Complaint Title", title],
        ["Crime Category", category],
        ["Priority", priority || "Medium"],
        ["Status", "Submitted"],
        ["Description", description],
      ],
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 }, 1: { cellWidth: 120 } },
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 10;

    // Location
    doc.setTextColor(8, 145, 178);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Incident Location", 14, y);
    y += 2;
    autoTable(doc, {
      startY: y,
      theme: "grid",
      headStyles: { fillColor: [8, 145, 178] },
      body: [
        ["Address", location || "N/A"],
        ["Latitude", coordinates ? coordinates.lat.toFixed(6) : "N/A"],
        ["Longitude", coordinates ? coordinates.lng.toFixed(6) : "N/A"],
      ],
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } },
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 10;

    // Evidence
    if (files.length > 0) {
      doc.setTextColor(8, 145, 178);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Evidence Files", 14, y);
      y += 2;
      autoTable(doc, {
        startY: y,
        theme: "grid",
        headStyles: { fillColor: [8, 145, 178] },
        head: [["#", "File Name", "Type"]],
        body: files.map((f, i) => [String(i + 1), f.name, f.type]),
        columnStyles: { 0: { cellWidth: 15 } },
        margin: { left: 14, right: 14 },
      });
      y = (doc as any).lastAutoTable.finalY + 10;
    }

    // Assigned Station
    doc.setTextColor(8, 145, 178);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Assigned Police Station", 14, y);
    y += 2;
    autoTable(doc, {
      startY: y,
      theme: "grid",
      headStyles: { fillColor: [8, 145, 178] },
      body: [
        ["Station Name", "Central Police Station"],
        ["Contact Number", "+91-11-2345-6789"],
      ],
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } },
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 14;

    // QR Code - render from canvas
    const qrCanvas = document.querySelector("#qr-code-canvas canvas") as HTMLCanvasElement;
    if (qrCanvas) {
      const qrData = qrCanvas.toDataURL("image/png");
      doc.addImage(qrData, "PNG", pageWidth - 50, y, 36, 36);
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(7);
      doc.text("Scan to verify complaint", pageWidth - 32, y + 40, { align: "center" });
    }

    // Footer
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setDrawColor(8, 145, 178);
    doc.line(14, pageHeight - 16, pageWidth - 14, pageHeight - 16);
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text("Smart Police Complaint & Crime Management System — Official Document", pageWidth / 2, pageHeight - 10, { align: "center" });

    doc.save(`Complaint_Report_${complaintId}.pdf`);
  };

  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleDownloadPDF}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all"
        >
          <Download className="h-4 w-4" /> Download PDF
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-lg border border-primary bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-all"
        >
          <Printer className="h-4 w-4" /> Print Report
        </button>
      </div>

      {/* Printable Report Preview */}
      <div ref={reportRef} className="glass-card rounded-xl p-6 space-y-5 text-sm">
        <div className="text-center border-b border-border pb-4">
          <p className="text-xs text-muted-foreground tracking-widest uppercase">Smart Police Complaint & Crime Management System</p>
          <h2 className="text-lg font-display font-bold text-primary mt-1">Official Complaint Report</h2>
          <p className="text-xs text-muted-foreground mt-1">
            {complaintId} &nbsp;|&nbsp; {submissionDate}
          </p>
        </div>

        {/* Citizen Information */}
        <div>
          <h3 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Citizen Information</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Full Name", citizenInfo?.name || "N/A"],
              ["Phone", citizenInfo?.phone || "N/A"],
              ["Email", citizenInfo?.email || "N/A"],
              ["Address", citizenInfo?.address || "N/A"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-muted/30 px-3 py-2">
                <span className="text-[10px] text-muted-foreground">{label}</span>
                <p className="text-foreground text-xs">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Complaint Details */}
        <div>
          <h3 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Complaint Details</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Title", title],
              ["Category", category],
              ["Priority", priority || "Medium"],
              ["Status", "Submitted"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-muted/30 px-3 py-2">
                <span className="text-[10px] text-muted-foreground">{label}</span>
                <p className="text-foreground text-xs">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 rounded-lg bg-muted/30 px-3 py-2">
            <span className="text-[10px] text-muted-foreground">Description</span>
            <p className="text-foreground text-xs whitespace-pre-wrap">{description}</p>
          </div>
        </div>

        {/* Location */}
        <div>
          <h3 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Incident Location</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/30 px-3 py-2 col-span-2">
              <span className="text-[10px] text-muted-foreground">Address</span>
              <p className="text-foreground text-xs">{location || "N/A"}</p>
            </div>
            {coordinates && (
              <>
                <div className="rounded-lg bg-muted/30 px-3 py-2">
                  <span className="text-[10px] text-muted-foreground">Latitude</span>
                  <p className="text-foreground text-xs font-mono">{coordinates.lat.toFixed(6)}</p>
                </div>
                <div className="rounded-lg bg-muted/30 px-3 py-2">
                  <span className="text-[10px] text-muted-foreground">Longitude</span>
                  <p className="text-foreground text-xs font-mono">{coordinates.lng.toFixed(6)}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Evidence */}
        {files.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Evidence Files</h3>
            <div className="space-y-1">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg bg-muted/30 px-3 py-2">
                  <span className="text-xs text-muted-foreground">{i + 1}.</span>
                  <span className="text-xs text-foreground">{f.name}</span>
                  <span className="text-[10px] text-muted-foreground ml-auto capitalize">{f.type}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assigned Station */}
        <div>
          <h3 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Assigned Police Station</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/30 px-3 py-2">
              <span className="text-[10px] text-muted-foreground">Station Name</span>
              <p className="text-foreground text-xs">Central Police Station</p>
            </div>
            <div className="rounded-lg bg-muted/30 px-3 py-2">
              <span className="text-[10px] text-muted-foreground">Contact</span>
              <p className="text-foreground text-xs">+91-11-2345-6789</p>
            </div>
          </div>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center pt-4 border-t border-border">
          <div id="qr-code-canvas">
            <QRCodeSVG value={verificationUrl} size={120} includeMargin />
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">
            Scan this QR code to verify the authenticity of this complaint.
          </p>
        </div>

        {/* Footer */}
        <div className="text-center pt-3 border-t border-border">
          <p className="text-[10px] text-muted-foreground">
            Smart Police Complaint & Crime Management System — Official Document
          </p>
        </div>
      </div>
    </div>
  );
}
