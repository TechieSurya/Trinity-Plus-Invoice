import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// True A4 portrait dimensions at 96 dpi (pixels)
const A4_W_PX = 794;
const A4_H_PX = 1123;

export const generatePDF = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    // Temporarily reset transform so html2canvas captures the element at its
    // native 794×1123 size, not the CSS-scaled preview size.
    const prev = element.style.transform;
    element.style.transform = 'none';

    const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: A4_W_PX,
        height: A4_H_PX,
        windowWidth: A4_W_PX,
        windowHeight: A4_H_PX,
    });

    // Restore the scale transform
    element.style.transform = prev;

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();   // 210mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${filename}.pdf`);
};

export const generatePNG = async (elementId: string, filename: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const prev = element.style.transform;
    element.style.transform = 'none';

    const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: A4_W_PX,
        height: A4_H_PX,
        windowWidth: A4_W_PX,
        windowHeight: A4_H_PX,
    });

    element.style.transform = prev;

    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
};

export const printInvoice = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Deep clone styles for printing
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
        .map(style => style.outerHTML)
        .join('');

    // Clone the element and reset its transform for printing at true size
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.transform = 'none';
    clone.style.position = 'static';

    printWindow.document.write(`
        <html>
            <head>
                <title>Print Voucher</title>
                ${styles}
                <style>
                    @page { size: A4 portrait; margin: 0; }
                    body { 
                        margin: 0; 
                        padding: 0; 
                        background: #fff;
                        -webkit-print-color-adjust: exact; 
                        print-color-adjust: exact;
                    }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                </style>
            </head>
            <body>
                ${clone.outerHTML}
            </body>
        </html>
    `);
    printWindow.document.close();

    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 1000);
};
