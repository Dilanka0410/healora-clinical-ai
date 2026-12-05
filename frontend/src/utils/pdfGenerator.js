import { jsPDF } from 'jspdf';
import { LOCALIZATIONS, SKIN_TONE_DISCLAIMER } from '../data/clinicalData';

function renderUnicodeTextImage(text, widthMm, fontSizePt = 7.0, color = '#991b1b', bgColor = '#fef2f2') {
  if (typeof document === 'undefined' || !text) return null;
  try {
    const pxPerMm = 15;
    const canvasW = Math.round(widthMm * pxPerMm);
    const fontPx = Math.round(((fontSizePt * 25.4) / 72) * pxPerMm);
    const lineHeightPx = Math.round(fontPx * 1.42);
    const fontFamily = '"Noto Sans Sinhala", "Iskoola Pota", "Nirmala UI", system-ui, sans-serif';

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.font = `${fontPx}px ${fontFamily}`;
    const words = text.split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= canvasW || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);

    const padTop = Math.round(fontPx * 0.2);
    const canvasH = Math.max(1, padTop + lines.length * lineHeightPx + Math.round(fontPx * 0.15));
    canvas.width = canvasW;
    canvas.height = canvasH;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.font = `${fontPx}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 0, padTop + idx * lineHeightPx);
    });

    return {
      dataUrl: canvas.toDataURL('image/png'),
      widthMm,
      heightMm: canvasH / pxPerMm,
    };
  } catch {
    return null;
  }
}

function loadImageForPdf(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 224;
        canvas.height = img.naturalHeight || 224;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateClinicalReferralPdf({
  result,
  preview,
  patientId,
  age,
  sex,
  loc,
  duration = 'Less than 1 month',
  isEvolving = false,
  isBleeding = false,
  isItchy = false,
  scanMeta = null,
  clinicianSaved = false,
  clinicianNotes = '',
  clinicianStatus = 'AI Screening Confirmed',
  clinicianReviewer = '',
  currentUser = null,
}) {
  if (!result || !result.prediction) return;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const margin = 14;
  const contentW = pageW - margin * 2;
  const refId = scanMeta?.refId || `${patientId}-${Date.now().toString().slice(-4)}`;
  const timestamp = scanMeta?.timestamp || new Date().toLocaleString();

  // Header Banner
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageW, 27, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Healora PRO Clinical Triage Summary', margin, 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Multimodal Dermoscopic AI Decision-Support & Specialist Referral Report', margin, 17.5);
  doc.setFontSize(8);
  doc.text(`Scan Ref ID: ${refId}`, pageW - margin, 11.5, { align: 'right' });
  doc.text(`Timestamp: ${timestamp}`, pageW - margin, 17.5, { align: 'right' });

  let y = 33;

  // Section 1: Patient Metadata & ABCDE Symptom Flags
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, 30, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('1. PATIENT METADATA & ABCDE SYMPTOM INTAKE', margin + 3.5, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const locLabel = LOCALIZATIONS.find((item) => item.value === loc)?.en || loc || 'Unknown';
  const sexLabel = sex === 'male' ? 'Male' : sex === 'female' ? 'Female' : 'Unknown';
  doc.text(`Patient ID: ${patientId || 'N/A'}`, margin + 3.5, y + 12.5);
  doc.text(`Age: ${age ?? 'N/A'} yrs`, margin + 3.5, y + 18);
  doc.text(`Biological Sex: ${sexLabel}`, margin + 3.5, y + 23.5);
  doc.text(`Anatomical Site: ${locLabel}`, margin + 52, y + 12.5);
  doc.text(`Symptom Duration: ${duration}`, margin + 52, y + 18);
  if (currentUser?.district) {
    doc.text(`District: ${currentUser.district}`, margin + 52, y + 23.5);
  }

  const midX = margin + 108;
  doc.setFont('helvetica', 'bold');
  doc.text('ABCDE Symptom Flags:', midX, y + 12.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`• Rapidly Evolving (Size/Shape/Color): ${isEvolving ? 'YES' : 'No'}`, midX, y + 18);
  doc.text(`• Bleeding / Oozing / Crusting: ${isBleeding ? 'YES' : 'No'}`, midX, y + 23.5);
  doc.text(`• Persistent Itching / Pain: ${isItchy ? 'YES' : 'No'}`, midX, y + 28.5);

  y += 34;

  // Optional Red Flag Escalation Strip
  if (Array.isArray(result.clinical_red_flags) && result.clinical_red_flags.length > 0) {
    const isEsc = Boolean(result.prediction.symptom_escalated);
    doc.setFillColor(isEsc ? 254 : 255, isEsc ? 242 : 251, isEsc ? 242 : 235);
    doc.setDrawColor(isEsc ? 248 : 251, isEsc ? 113 : 191, isEsc ? 113 : 36);
    const flagText = result.clinical_red_flags.join(' | ');
    const wrappedFlags = doc.splitTextToSize(`Clinical Red Flags: ${flagText}`, contentW - 7);
    const boxH = Math.max(10, wrappedFlags.length * 4 + 4);
    doc.roundedRect(margin, y, contentW, boxH, 1.5, 1.5, 'FD');
    doc.setTextColor(isEsc ? 153 : 146, isEsc ? 27 : 64, isEsc ? 27 : 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text(wrappedFlags, margin + 3.5, y + 5);
    y += boxH + 4;
  }

  // Section 2: AI Diagnostic Assessment
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, 56, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('2. AI DIAGNOSTIC ASSESSMENT (DenseNet-121 Multimodal)', margin + 3.5, y + 6);

  const riskStr = result.prediction.risk_level || '';
  if (/Critical|High/i.test(riskStr)) {
    doc.setTextColor(185, 28, 28);
  } else if (/Moderate|Inconclusive/i.test(riskStr)) {
    doc.setTextColor(180, 83, 9);
  } else {
    doc.setTextColor(4, 120, 87);
  }

  doc.setFontSize(11);
  doc.text(
    `Predicted Class: ${result.prediction.diagnosis} (${(result.prediction.code || '').toUpperCase()})`,
    margin + 3.5,
    y + 13
  );
  doc.setFontSize(9);
  doc.text(`Risk Stratification Tier: ${riskStr}`, margin + 3.5, y + 18.5);
  const clinicalMsg =
    result.clinical_message ||
    result.prediction.clinical_message ||
    result.confidence_note ||
    result.prediction.confidence_note ||
    '';
  if (clinicalMsg) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.2);
    doc.setTextColor(120, 53, 15);
    const wrappedMsg = doc.splitTextToSize(clinicalMsg, contentW - 7);
    doc.text(wrappedMsg.slice(0, 2), margin + 3.5, y + 22.3);
  }
  doc.setTextColor(30, 41, 59);
  doc.text(`Model Confidence Score: ${result.prediction.confidence}%`, pageW - margin - 3.5, y + 13, {
    align: 'right',
  });

  // Class Probability Breakdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.text('Differential Class Probability Breakdown:', margin + 3.5, y + 24.5);

  const probs = Array.isArray(result.class_probabilities) ? result.class_probabilities.slice(0, 7) : [];
  if (probs.length > 0) {
    probs.forEach((item, idx) => {
      const rowY = y + 29 + idx * 3.8;
      doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(30, 41, 59);
      doc.text(`${item.label} (${item.code})`, margin + 4, rowY);

      const barX = margin + 68;
      const barW = 90;
      doc.setFillColor(226, 232, 240);
      doc.rect(barX, rowY - 2.3, barW, 2.2, 'F');
      doc.setFillColor(idx === 0 ? 37 : 100, idx === 0 ? 99 : 116, idx === 0 ? 235 : 139);
      doc.rect(barX, rowY - 2.3, Math.max(0.8, (barW * Number(item.probability || 0)) / 100), 2.2, 'F');

      doc.text(`${item.probability}%`, pageW - margin - 4, rowY, { align: 'right' });
    });
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(
      `Primary Match: ${result.prediction.diagnosis} (${result.prediction.confidence}%)`,
      margin + 4,
      y + 32
    );
  }

  y += 60;

  // Section 3: Visual Evidence (Side-by-Side Original + Grad-CAM Heatmap)
  const hasClinicianAddendum = clinicianSaved || Boolean(clinicianNotes.trim());
  const visualBoxH = hasClinicianAddendum ? 52 : 62;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, visualBoxH, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('3. VISUAL EVIDENCE (DERMOSCOPY & EXPLAINABLE AI)', margin + 3.5, y + 6);

  const [origDataUrl, heatmapDataUrl] = await Promise.all([
    loadImageForPdf(preview),
    loadImageForPdf(result.heatmap_overlay),
  ]);

  const imgBoxW = hasClinicianAddendum ? 54 : 64;
  const imgBoxH = hasClinicianAddendum ? 36 : 45;
  const leftImgX = margin + 12;
  const rightImgX = pageW - margin - 12 - imgBoxW;
  const imgTopY = y + 9.5;

  // Original Dermoscopic Image
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(255, 255, 255);
  doc.rect(leftImgX, imgTopY, imgBoxW, imgBoxH, 'FD');
  if (origDataUrl) {
    doc.addImage(origDataUrl, 'JPEG', leftImgX + 1, imgTopY + 1, imgBoxW - 2, imgBoxH - 2);
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Original lesion image unavailable', leftImgX + imgBoxW / 2, imgTopY + imgBoxH / 2, {
      align: 'center',
    });
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('Original Dermoscopic / Clinical Image', leftImgX + imgBoxW / 2, imgTopY + imgBoxH + 4.2, {
    align: 'center',
  });

  // Grad-CAM Heatmap
  doc.setDrawColor(147, 197, 253);
  doc.setFillColor(255, 255, 255);
  doc.rect(rightImgX, imgTopY, imgBoxW, imgBoxH, 'FD');
  if (heatmapDataUrl) {
    doc.addImage(heatmapDataUrl, 'JPEG', rightImgX + 1, imgTopY + 1, imgBoxW - 2, imgBoxH - 2);
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const noteLines = doc.splitTextToSize(
      'Grad-CAM attention overlay not stored in archive (privacy/memory-optimized mode).',
      imgBoxW - 8
    );
    doc.text(noteLines, rightImgX + imgBoxW / 2, imgTopY + imgBoxH / 2 - 2, { align: 'center' });
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(29, 78, 216);
  doc.text('Grad-CAM Explainable AI Heatmap', rightImgX + imgBoxW / 2, imgTopY + imgBoxH + 4.2, {
    align: 'center',
  });

  y += visualBoxH + 4;

  const discY = 250;
  const discH = 36;

  // Section 4 (Optional): Clinician Second-Opinion Review Addendum
  if (hasClinicianAddendum && y < discY - 14) {
    const reviewerName = (clinicianReviewer || currentUser?.name || 'Consultant Dermatologist').trim();
    const noteBody = clinicianNotes.trim() || 'No additional narrative notes entered.';
    const wrappedClinNotes = doc.splitTextToSize(`Physician Notes: ${noteBody}`, contentW - 7).slice(0, 4);
    const clinBoxH = Math.min(discY - 3 - y, 15 + wrappedClinNotes.length * 3.6);
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(147, 197, 253);
    doc.roundedRect(margin, y, contentW, clinBoxH, 2, 2, 'FD');

    doc.setTextColor(30, 58, 138);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('4. CLINICIAN SECOND-OPINION REVIEW', margin + 3.5, y + 5.5);
    doc.setFontSize(8);
    doc.text(`Status: ${clinicianStatus}  |  Reviewed By: ${reviewerName}`, margin + 3.5, y + 10.5);

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.text(wrappedClinNotes, margin + 3.5, y + 15);
  }

  // Medical Disclaimer & Skin-Tone Limitation anchored at bottom of Page 1
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(252, 165, 165);
  doc.roundedRect(margin, discY, contentW, discH, 2, 2, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.0);
  doc.text('MEDICAL DISCLAIMER & SKIN-TONE LIMITATION', margin + 3.5, discY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  const discLines = doc.splitTextToSize(
    'This Healora PRO report is generated by an AI-assisted clinical triage screening tool for decision-support and referral prioritization only—histopathological biopsy and in-person dermatologist examination remain required for definitive diagnosis.',
    contentW - 7
  );
  doc.text(discLines, margin + 3.5, discY + 9.5);

  const skinToneEnY = discY + 9.5 + discLines.length * 3.1 + 0.8;
  const skinToneEnLines = doc.splitTextToSize(SKIN_TONE_DISCLAIMER.en, contentW - 7);
  doc.text(skinToneEnLines, margin + 3.5, skinToneEnY);

  const sinhalaImgY = skinToneEnY + skinToneEnLines.length * 3.1 + 0.6;
  const sinhalaImg = renderUnicodeTextImage(SKIN_TONE_DISCLAIMER.si, contentW - 7, 6.8, '#991b1b', '#fef2f2');
  if (sinhalaImg) {
    const maxImgH = Math.max(4, discY + discH - 1.2 - sinhalaImgY);
    const scale = sinhalaImg.heightMm > maxImgH ? maxImgH / sinhalaImg.heightMm : 1;
    doc.addImage(
      sinhalaImg.dataUrl,
      'PNG',
      margin + 3.5,
      sinhalaImgY - 1.2,
      sinhalaImg.widthMm * scale,
      sinhalaImg.heightMm * scale
    );
  }

  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`Healora PRO Clinical AI Engine • Page 1 of 1 • Ref: ${refId}`, pageW / 2, 291.5, {
    align: 'center',
  });

  doc.save(`Healora_Clinical_Referral_${refId}.pdf`);
}
