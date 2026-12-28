import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolio';
import type { PortfolioData } from '../types/portfolio';
import { isConfiguredValue } from './portfolioFilters';

interface PdfLine {
  text: string;
  font: 'F1' | 'F2' | 'F3';
  size: number;
  x: number;
  y: number;
  color: [number, number, number];
}

function escapePdfText(input: string): string {
  const normalized = input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ');
  return normalized.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

/**
 * Generates a valid, dependency-free PDF 1.4 resume document from the current
 * live PortfolioData (including any owner-saved edits).
 */
export function buildResumePdfBytes(
  data: PortfolioData = DEFAULT_PORTFOLIO_DATA
): Uint8Array {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 50;
  const maxWidthChars = 88;
  const lines: PdfLine[] = [];
  const rules: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: [number, number, number];
    width: number;
  }[] = [];

  const obsidian: [number, number, number] = [0.09, 0.09, 0.11];
  const muted: [number, number, number] = [0.36, 0.34, 0.31];
  const gold: [number, number, number] = [0.64, 0.50, 0.25];

  let y = 742;

  const addLine = (line: Omit<PdfLine, 'y'> & { dy: number }) => {
    if (y < 54) {
      return;
    }
    lines.push({
      text: line.text,
      font: line.font,
      size: line.size,
      x: line.x,
      y,
      color: line.color,
    });
    y -= line.dy;
  };

  const addSectionHeading = (title: string) => {
    if (y < 82) {
      return;
    }
    y -= 10;
    rules.push({
      x1: marginX,
      y1: y + 11,
      x2: pageWidth - marginX,
      y2: y + 11,
      color: [0.85, 0.80, 0.72],
      width: 0.75,
    });
    addLine({
      text: title.toUpperCase(),
      font: 'F2',
      size: 9.5,
      x: marginX,
      color: gold,
      dy: 16,
    });
  };

  // Header
  addLine({ text: data.profile.name, font: 'F3', size: 22, x: marginX, color: obsidian, dy: 18 });
  addLine({ text: data.profile.roleLine, font: 'F1', size: 10.5, x: marginX, color: muted, dy: 14 });

  const contactBits = [
    data.profile.location,
    `GitHub: ${data.contact.githubUrl}`,
    isConfiguredValue(data.contact.email) ? `Email: ${data.contact.email}` : 'Email: [YOUR EMAIL]',
    isConfiguredValue(data.contact.linkedinUrl)
      ? `LinkedIn: ${data.contact.linkedinUrl}`
      : 'LinkedIn: [YOUR LINKEDIN URL]',
  ];
  addLine({
    text: contactBits.slice(0, 2).join('  |  '),
    font: 'F1',
    size: 8.5,
    x: marginX,
    color: muted,
    dy: 12,
  });
  addLine({
    text: contactBits.slice(2).join('  |  '),
    font: 'F1',
    size: 8.5,
    x: marginX,
    color: muted,
    dy: 16,
  });

  // Profile Summary
  addSectionHeading('Profile');
  for (const line of wrapText(data.profile.subtitle, maxWidthChars)) {
    addLine({ text: line, font: 'F1', size: 9.5, x: marginX, color: obsidian, dy: 13 });
  }
  addLine({
    text: `Career Interests: ${data.profile.careerInterests.join(', ')}`,
    font: 'F1',
    size: 9,
    x: marginX,
    color: muted,
    dy: 14,
  });

  // Education
  addSectionHeading('Education');
  for (const edu of data.education) {
    addLine({ text: edu.degree, font: 'F2', size: 10, x: marginX, color: obsidian, dy: 13 });
    addLine({
      text: `${edu.institution}, ${edu.location}  |  ${edu.stage}  |  CGPA: ${edu.cgpa}`,
      font: 'F1',
      size: 9.2,
      x: marginX,
      color: muted,
      dy: 14,
    });
  }

  // Technical Skills
  addSectionHeading('Technical Skills');
  for (const group of data.skillGroups) {
    const content = `${group.title}: ${group.items.join(', ')}`;
    for (const line of wrapText(content, maxWidthChars)) {
      addLine({ text: line, font: 'F1', size: 9.2, x: marginX, color: obsidian, dy: 13 });
    }
  }
  y -= 2;

  // Featured Projects
  addSectionHeading('Selected Projects');
  for (const project of data.projects) {
    addLine({ text: project.title, font: 'F2', size: 9.6, x: marginX, color: obsidian, dy: 12 });
    for (const descLine of wrapText(project.description, maxWidthChars + 4)) {
      addLine({ text: descLine, font: 'F1', size: 8.8, x: marginX, color: muted, dy: 11.5 });
    }
    const techLine = `Technologies / Focus: ${project.technologies.join(', ')}`;
    for (const tLine of wrapText(techLine, maxWidthChars + 6)) {
      addLine({ text: tLine, font: 'F1', size: 8.5, x: marginX, color: gold, dy: 11.5 });
    }
    y -= 6;
  }

  // Experience
  addSectionHeading('Experience & Internships');
  for (const exp of data.experience) {
    const heading = exp.period?.trim()
      ? `${exp.organization} - ${exp.role} (${exp.period.trim()})`
      : `${exp.organization} - ${exp.role}`;
    addLine({
      text: heading,
      font: 'F2',
      size: 9.8,
      x: marginX,
      color: obsidian,
      dy: 12.5,
    });
    for (const line of wrapText(exp.summary, maxWidthChars + 2)) {
      addLine({
        text: line,
        font: 'F1',
        size: 9,
        x: marginX,
        color: muted,
        dy: 12,
      });
    }
    y -= 4;
  }

  // Certifications & Membership
  addSectionHeading('Certifications, Achievements & IEEE Membership');
  if (data.membership?.memberId) {
    addLine({
      text: `${data.membership.organization} ${data.membership.category} | ID: ${data.membership.memberId} | ${data.membership.section} | Valid until ${data.membership.validity}`,
      font: 'F2',
      size: 8.6,
      x: marginX,
      color: obsidian,
      dy: 11.5,
    });
  }
  const filledCreds = data.credentials.filter(
    (c) => !c.title.startsWith('Add ') && c.title !== 'IEEE Membership Details'
  );
  if (filledCreds.length > 0) {
    for (const cred of filledCreds) {
      const extra = [cred.issuer, cred.certificateNumber ? `Cert No: ${cred.certificateNumber}` : '']
        .filter(Boolean)
        .join(' | ');
      const lineText = extra ? `${cred.title} (${extra})` : cred.title;
      for (const line of wrapText(`- ${lineText}`, maxWidthChars + 6)) {
        addLine({ text: line, font: 'F1', size: 8.3, x: marginX, color: muted, dy: 10.5 });
      }
    }
  }

  // Footer note
  lines.push({
    text: `Generated from the portfolio of ${data.profile.name}`,
    font: 'F1',
    size: 7.5,
    x: marginX,
    y: 34,
    color: muted,
  });

  const streamOps: string[] = [];
  for (const rule of rules) {
    streamOps.push(
      `${rule.color[0].toFixed(3)} ${rule.color[1].toFixed(3)} ${rule.color[2].toFixed(3)} RG`,
      `${rule.width.toFixed(2)} w`,
      `${rule.x1.toFixed(2)} ${rule.y1.toFixed(2)} m ${rule.x2.toFixed(2)} ${rule.y2.toFixed(2)} l S`
    );
  }
  for (const item of lines) {
    streamOps.push(
      'BT',
      `${item.color[0].toFixed(3)} ${item.color[1].toFixed(3)} ${item.color[2].toFixed(3)} rg`,
      `/${item.font} ${item.size.toFixed(1)} Tf`,
      `${item.x.toFixed(2)} ${item.y.toFixed(2)} Td`,
      `(${escapePdfText(item.text)}) Tj`,
      'ET'
    );
  }

  const streamContent = streamOps.join('\n');
  const streamBytesLength = new TextEncoder().encode(streamContent).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>\nendobj\n',
    `7 0 obj\n<< /Length ${streamBytesLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  const offsets: number[] = [];
  let cursor = header.length;
  for (const obj of objects) {
    offsets.push(cursor);
    cursor += obj.length;
  }

  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    xref += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${cursor}\n%%EOF\n`;
  return new TextEncoder().encode(header + objects.join('') + xref + trailer);
}

/**
 * Triggers an immediate browser download of the generated resume PDF.
 */
export function triggerResumeDownload(
  data: PortfolioData = DEFAULT_PORTFOLIO_DATA
): void {
  const bytes = buildResumePdfBytes(data);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeFileName = data.profile.name
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  link.download = `${safeFileName || 'Portfolio'}_Resume.pdf`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
