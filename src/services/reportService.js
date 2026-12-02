import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generateAgriculturalReport({
  farmName = 'My Agricultural Plot',
  includeSections,
  diseaseRecords = [],
  soilRecords = [],
  irrigationRecords = [],
  fertilizerRecords = [],
  observations = [],
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 18;

  // Header Banner
  doc.setFillColor(20, 83, 45);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CropGuard — Agricultural Decision Support Report', 14, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Plot / Farm: ${farmName}   |   Generated: ${new Date().toLocaleString()}`, 14, 21);

  y = 36;
  doc.setTextColor(23, 43, 34);

  const ensureSpace = (needed = 30) => {
    if (y + needed > 272) {
      doc.addPage();
      y = 20;
    }
  };

  const addSectionTitle = (title) => {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(22, 134, 91);
    doc.text(title, 14, y);
    y += 2;
    doc.setDrawColor(220, 239, 227);
    doc.setLineWidth(0.5);
    doc.line(14, y, pageWidth - 14, y);
    y += 6;
    doc.setTextColor(23, 43, 34);
  };

  // Summary Table
  addSectionTitle('1. Report Summary');
  autoTable(doc, {
    startY: y,
    head: [['Module', 'Included Records', 'Data Source']],
    body: [
      ['Leaf Image & Plant Health', includeSections.disease ? diseaseRecords.length : 'Excluded', 'Local Rule-Based Analysis'],
      ['Soil Suitability Analysis', includeSections.soil ? soilRecords.length : 'Excluded', 'Rule-Based Agronomic Scoring'],
      ['Irrigation Estimates', includeSections.irrigation ? irrigationRecords.length : 'Excluded', 'Configurable Water Model'],
      ['Fertilizer Guidance', includeSections.fertilizer ? fertilizerRecords.length : 'Excluded', 'Rule-Based Nutrient Ranges'],
      ['Crop Observations', includeSections.observations ? observations.length : 'Excluded', 'User-Recorded Logs'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [22, 134, 91], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 3 },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 10;

  if (includeSections.disease && diseaseRecords.length > 0) {
    addSectionTitle('2. Local Leaf Image & Plant Health Estimates');
    autoTable(doc, {
      startY: y,
      head: [['Date', 'Subject', 'Estimated Condition', 'Status', 'Green / Discoloration']],
      body: diseaseRecords.slice(0, 15).map((r) => [
        new Date(r.analyzedAt).toLocaleDateString(),
        r.crop || 'Leaf Sample',
        r.diseaseName,
        r.isHealthy ? 'Healthy-looking' : 'Visible Symptoms',
        r.greenPercent !== undefined ? `${r.greenPercent}% / ${r.discolorationPercent}%` : `${r.confidencePercent ?? '-'}%`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [20, 83, 45] },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  if (includeSections.soil && soilRecords.length > 0) {
    addSectionTitle('3. Soil Suitability Analysis');
    autoTable(doc, {
      startY: y,
      head: [['Date', 'Crop', 'Soil Type', 'pH', 'N / P / K (kg/ha)', 'Score']],
      body: soilRecords.slice(0, 15).map((r) => [
        new Date(r.analyzedAt).toLocaleDateString(),
        r.crop,
        r.soilType,
        r.parameters.ph.value,
        `${r.parameters.nitrogen.value} / ${r.parameters.phosphorus.value} / ${r.parameters.potassium.value}`,
        `${r.overallScore}/100 (${r.suitabilityLabel})`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [20, 83, 45] },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  if (includeSections.irrigation && irrigationRecords.length > 0) {
    addSectionTitle('4. Smart Irrigation Estimates');
    autoTable(doc, {
      startY: y,
      head: [['Date', 'Crop', 'Area', 'Method', 'Daily Est. (L)', 'Weekly Est. (L)', 'Interval']],
      body: irrigationRecords.slice(0, 15).map((r) => [
        new Date(r.calculatedAt).toLocaleDateString(),
        r.crop,
        `${r.area} ${r.areaUnit}`,
        r.irrigationMethod,
        r.dailyLiters.toLocaleString(),
        r.weeklyLiters.toLocaleString(),
        `Every ${r.recommendedIntervalDays} d`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [20, 83, 45] },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  if (includeSections.fertilizer && fertilizerRecords.length > 0) {
    addSectionTitle('5. Fertilizer & Nutrient Guidance');
    autoTable(doc, {
      startY: y,
      head: [['Date', 'Crop', 'Stage', 'N Status', 'P Status', 'K Status']],
      body: fertilizerRecords.slice(0, 15).map((r) => [
        new Date(r.generatedAt).toLocaleDateString(),
        r.crop,
        r.growthStage,
        r.nutrients.nitrogen.label,
        r.nutrients.phosphorus.label,
        r.nutrients.potassium.label,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [20, 83, 45] },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  if (includeSections.observations && observations.length > 0) {
    addSectionTitle('6. Recorded Crop Observations');
    autoTable(doc, {
      startY: y,
      head: [['Date', 'Crop', 'Recorded Status', 'Notes']],
      body: observations.slice(0, 20).map((o) => [
        o.date,
        o.cropName,
        o.healthStatus,
        (o.notes || '').slice(0, 90),
      ]),
      theme: 'striped',
      headStyles: { fillColor: [20, 83, 45] },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  }

  // Disclaimer Box
  ensureSpace(32);
  doc.setFillColor(234, 247, 239);
  doc.setDrawColor(22, 134, 91);
  doc.roundedRect(14, y, pageWidth - 28, 26, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(20, 83, 45);
  doc.text('Important Limitations & Disclaimer', 18, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(23, 43, 34);
  const disclaimerText =
    'CropGuard provides AI-assisted educational predictions and rule-based agronomic estimates. Results are not a substitute for professional agricultural diagnosis, certified laboratory soil testing, or local extension officer advice.';
  doc.text(doc.splitTextToSize(disclaimerText, pageWidth - 36), 18, y + 13);

  // Page numbers on all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(104, 120, 110);
    doc.text(`CropGuard Report  •  Page ${i} of ${totalPages}`, pageWidth - 14, 290, { align: 'right' });
  }

  const filename = `CropGuard_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
  return filename;
}
