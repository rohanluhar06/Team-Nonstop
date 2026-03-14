import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Helper to trigger browser download
const triggerDownload = (blob, filename) => {
  console.log(`[Export] Triggering download for: ${filename} (Size: ${blob.size} bytes)`);
  
  // Forcing the browser to treat this as a download rather than opening it
  const forcedBlob = new Blob([blob], { type: 'application/octet-stream' });
  const url = window.URL.createObjectURL(forcedBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.download = filename;
  
  // Ensure the link is not visible but in the DOM
  link.style.display = 'none';
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  
  try {
    // Standard click
    link.click();
    console.log('[Export] Standard click triggered.');
  } catch (err) {
    console.warn('[Export] Standard click failed, using dispatchEvent.', err);
    // Fallback for some specific browser settings
    const clickEvent = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true
    });
    link.dispatchEvent(clickEvent);
  }
  
  // Cleanup with a reasonable delay
  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
    window.URL.revokeObjectURL(url);
    console.log(`[Export] Successfully cleared resources for: ${filename}`);
  }, 10000); // 10s is very safe for large files
};

export const downloadCSV = (data, filename) => {
  console.log(`[Export] Starting CSV export for ${filename}...`);
  if (!data || !data.length) {
    console.warn('[Export] No data provided for CSV export.');
    return;
  }

  try {
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.join(','));

    // Add data rows
    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header] === undefined || row[header] === null ? '' : row[header];
        const escaped = ('' + val).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    const csvContent = csvRows.join('\n');
    console.log(`[Export] CSV content generated (${csvContent.length} chars).`);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, `${filename}.csv`);
  } catch (err) {
    console.error('[Export] CSV generation failed:', err);
    alert('Failed to generate CSV. Check console for details.');
  }
};

export const generatePDFReport = (title, headers, body, filename) => {
  console.log(`[Export] Starting PDF report generation: ${title}...`);
  try {
    const doc = new jsPDF();

    // Add Branding Header
    doc.setFontSize(22);
    doc.setTextColor(59, 130, 246); // Primary Blue
    doc.text('CoreInventory', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 26);

    // Add Report Title
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text(title, 14, 40);

    // Generate Table
    autoTable(doc, {
      startY: 45,
      head: [headers],
      body: body,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246], textColor: 255 },
      styles: { fontSize: 9 },
      alternateRowStyles: { fillColor: [249, 250, 251] }
    });

    console.log('[Export] PDF generated. Triggering download.');
    const blob = doc.output('blob');
    triggerDownload(blob, `${filename}.pdf`);
  } catch (err) {
    console.error('[Export] PDF generation failed:', err);
    alert('Failed to generate PDF report. Check console for details.');
  }
};

// Generate a single transaction receipt
export const generateReceiptPDF = (transaction) => {
  console.log(`[Export] Starting Receipt PDF for ${transaction._id}...`);
  try {
    const doc = new jsPDF();
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(59, 130, 246);
  doc.text('CoreInventory', 14, 20);
  
  doc.setFontSize(12);
  doc.setTextColor(31, 41, 55);
  doc.text('OFFICIAL TRANSACTION RECEIPT', 14, 35);
  
  // Divider
  doc.setDrawColor(229, 231, 235);
  doc.line(14, 40, 196, 40);

  // Content
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text('Transaction ID:', 14, 50);
  doc.setTextColor(31, 41, 55);
  doc.text(transaction._id, 50, 50);

  doc.setTextColor(107, 114, 128);
  doc.text('Date:', 14, 58);
  doc.setTextColor(31, 41, 55);
  doc.text(new Date(transaction.createdAt).toLocaleString(), 50, 58);

  doc.setTextColor(107, 114, 128);
  doc.text('Type:', 14, 66);
  doc.setTextColor(31, 41, 55);
  doc.text(transaction.type, 50, 66);

  doc.setTextColor(107, 114, 128);
  doc.text('Product:', 14, 74);
  doc.setTextColor(31, 41, 55);
  doc.text(transaction.product?.name || 'N/A', 50, 74);

  doc.setTextColor(107, 114, 128);
  doc.text('Quantity:', 14, 82);
  doc.setTextColor(31, 41, 55);
  doc.setFontSize(14);
  doc.text(`${transaction.quantity}`, 50, 82);
  doc.setFontSize(10);

  let currentY = 90;
  if (transaction.sourceLocation) {
    doc.setTextColor(107, 114, 128);
    doc.text('From:', 14, currentY);
    doc.setTextColor(31, 41, 55);
    doc.text(transaction.sourceLocation.name, 50, currentY);
    currentY += 8;
  }

  if (transaction.destinationLocation) {
    doc.setTextColor(107, 114, 128);
    doc.text('To:', 14, currentY);
    doc.setTextColor(31, 41, 55);
    doc.text(transaction.destinationLocation.name, 50, currentY);
    currentY += 8;
  }

  doc.setTextColor(107, 114, 128);
  doc.text('Status:', 14, currentY);
  doc.setTextColor(31, 41, 55);
  doc.text(transaction.status.toUpperCase(), 50, currentY);
  
  currentY += 12;
  doc.line(14, currentY, 196, currentY);
  currentY += 10;

  doc.setTextColor(107, 114, 128);
  doc.text('Performed By:', 14, currentY);
  doc.setTextColor(31, 41, 55);
  doc.text(transaction.performedBy?.username || 'System', 50, currentY);

  if (transaction.approvedBy) {
    currentY += 8;
    doc.setTextColor(107, 114, 128);
    doc.text('Approved By:', 14, currentY);
    doc.setTextColor(31, 41, 55);
    doc.text(transaction.approvedBy.username, 50, currentY);
  }

  // Footer note
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text('This is a computer-generated document. CoreInventory.', 105, 280, { align: 'center' });

  console.log('[Export] Receipt PDF generated. Triggering download.');
    const blob = doc.output('blob');
    triggerDownload(blob, `Receipt_${transaction.type}_${transaction._id.substring(0, 8)}.pdf`);
  } catch (err) {
    console.error('[Export] Receipt PDF generation failed:', err);
    alert('Failed to generate Receipt PDF. Check console for details.');
  }
};
