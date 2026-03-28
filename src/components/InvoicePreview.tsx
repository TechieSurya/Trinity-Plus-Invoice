import React, { useState, useEffect, useRef } from 'react';
import type { InvoiceData } from '../types/invoiceTypes';
import { Printer, Download, Image as ImageIcon } from 'lucide-react';
import { amountToWords } from '../utils/calculateTotals';

interface InvoicePreviewProps {
  data: InvoiceData;
  onDownloadPDF: () => void;
  onDownloadPNG: () => void;
  onPrint: () => void;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  data,
  onDownloadPDF,
  onDownloadPNG,
  onPrint,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth - 48; // Using 48px padding (24px each side)
        const targetWidth = 794;
        if (containerWidth < targetWidth) {
          setScale(containerWidth / targetWidth);
        } else {
          setScale(1);
        }
      }
    };

    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    updateScale();
    return () => resizeObserver.disconnect();
  }, []);

  const {
    companyInfo,
    customerInfo,
    items = [],
    invoiceNumber,
    invoiceDate,
    dueDate,
    notes,
    terms,
  } = data;

  // Compute totals locally so they are always accurate in the preview
  const subtotal = items.reduce(
    (acc, curr) => acc + curr.quantity * curr.unitPrice * (curr.days || 1),
    0
  );
  const computedTotal = Math.round(subtotal * 100) / 100;
  const roundingDiff = Math.round(computedTotal) - computedTotal;

  const renderInvoice = () => (
        <div
          className="bg-white mx-auto print:shadow-none print:!m-0 text-slate-800 font-sans relative flex flex-col p-8 border border-slate-200 shrink-0"
          style={{ width: '794px', minHeight: '1123px' }}
        >
          {/* Header Row */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex flex-col items-start gap-3">
              {companyInfo?.logo && (
                <img 
                  src={companyInfo.logo} 
                  alt="Company Logo" 
                  className="h-24 w-auto object-contain shrink-0"
                />
              )}
              <div>
                <h1 className="text-xl font-black text-slate-900 uppercase tracking-wide leading-tight">
                  {companyInfo.name || 'VELAAN MART AGRITECH PRIVATE LIMITED'}
                </h1>
                <div className="text-[11px] text-slate-600 leading-tight mt-1">
                  {companyInfo.address ||
                    'Velaan Mart, FORUM - TABIF, Navalurkottapattu, Trichy Tamil Nadu 620027, India'}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">
                TAX INVOICE
              </h2>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 border border-slate-200 text-[11px] mb-6">
            <div className="border-r border-slate-200">
              {[
                ['Invoice Number', `: INV-${invoiceNumber}`],
                ['Invoice Date', `: ${invoiceDate}`],
                ['Terms', ': Net 15'],
                ['Due Date', `: ${dueDate}`],
                
                
              ].map(([label, val], idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 p-1 border-b border-slate-100 last:border-0"
                >
                  <span className="text-slate-500 px-2">{label}</span>
                  <span className="font-bold text-slate-900">{val}</span>
                </div>
              ))}
            </div>
            <div>
              {[
                [
                  'Place Of Supply',
                  companyInfo.placeOfSupply ? `: ${companyInfo.placeOfSupply}` : '',
                ],
              ].filter(([, v]) => v).map(([label, val], idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 p-1 border-b border-slate-100 last:border-0"
                >
                  <span className="text-slate-500 px-2">{label}</span>
                  <span className="font-bold text-slate-900">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bill To */}
          <div className="border border-slate-200 text-[11px] mb-6">
            <div className="p-1 px-3 bg-slate-50 border-b border-slate-200 uppercase tracking-widest text-slate-700 font-bold">
              Bill To
            </div>
            <div className="p-3 min-h-[60px]">
              <p className="font-black text-slate-900 mb-1">
                {customerInfo.name || 'Customer Name'}
              </p>
              <p className="text-slate-500 whitespace-pre-wrap leading-relaxed">
                {customerInfo.address || ''}
              </p>
            </div>
          </div>


          {/* Items Table */}
          <div className="flex-1 border border-slate-200">
            <table className="w-full text-[10px] border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                  <th className="p-1.5 border-r border-slate-200 w-8">#</th>
                  <th className="p-1.5 border-r border-slate-200 text-left">
                    Item & Description
                  </th>
                  <th className="p-1.5 border-r border-slate-200 text-center w-20">
                    Qty
                  </th>
                  {items.some(item => typeof item.days === 'number' && item.days > 0) && (
                    <th className="p-1.5 border-r border-slate-200 text-center w-20">
                      Days
                    </th>
                  )}
                  <th className="p-1.5 border-r border-slate-200 text-right w-24">
                    {items.some(item => typeof item.days === 'number' && item.days > 0) ? 'Rent/Day (₹)' : 'Rate (₹)'}
                  </th>
                  <th className="p-1.5 text-right w-24">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const cgstRate = item.taxPercent / 2;
                  const cgstAmt =
                    (item.quantity * item.unitPrice * cgstRate) / 100;
                  return (
                    <tr
                      key={item.id}
                      className="border-b border-slate-200 h-10"
                    >
                      <td className="p-1.5 border-r border-slate-200 text-center text-slate-500">
                        {index + 1}
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <p className="font-bold text-slate-800">{item.name}</p>
                        {item.description && (
                          <p className="text-[9px] text-slate-400 leading-tight mt-0.5">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="p-1.5 border-r border-slate-200 text-center">
                        <span className="font-bold">{item.quantity}</span>{' '}
                        <span className="text-[8px] text-slate-400">
                          {item.unit || 'Nos'}
                        </span>
                      </td>
                      {items.some(i => typeof i.days === 'number' && i.days > 0) && (
                        <td className="p-1.5 border-r border-slate-200 text-center font-bold">
                          {item.days || '-'}
                        </td>
                      )}
                      <td className="p-1.5 border-r border-slate-200 text-right font-bold">
                        {item.unitPrice.toFixed(2)}
                      </td>
                      <td className="p-1.5 text-right font-bold text-slate-900">
                        {(item.quantity * item.unitPrice * (item.days || 1)).toLocaleString(
                          'en-IN',
                          { minimumFractionDigits: 2 }
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer Summary */}
          <div className="flex border-x border-b border-slate-200 text-[10px]">
            <div className="flex-1 p-4 border-r border-slate-200 space-y-4">
              <div>
                <p className="text-slate-500">Items in Total {items.length}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                  Total In Words
                </p>
                <p className="text-[11px] font-black italic text-slate-900 leading-tight whitespace-normal">
                  {amountToWords(computedTotal)}
                </p>
              </div>
              {notes && (
                <div>
                  <p className="font-bold text-slate-500 mb-0.5">Notes</p>
                  <p className="text-slate-600 leading-tight">{notes}</p>
                </div>
              )}
              {terms && (
                <div>
                  <p className="font-bold text-slate-500 mb-0.5">
                    Terms & Conditions
                  </p>
                  <p className="text-slate-500 text-[9px] leading-tight whitespace-pre-wrap">
                    {terms}
                  </p>
                </div>
              )}
            </div>
            <div className="w-64 shrink-0 bg-slate-50/20">
               {[
                 [
                   'Sub Total',
                   subtotal.toLocaleString('en-IN', {
                     minimumFractionDigits: 2,
                   }),
                 ],
                 ['Rounding', roundingDiff.toFixed(2)],
              ].map(([label, val], idx) => (
                <div
                  key={idx}
                  className="p-2 px-3 border-b border-slate-100 flex justify-between"
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="font-bold">{val}</span>
                </div>
              ))}
              <div className="p-3 px-3 border-b border-slate-100 flex justify-between items-center bg-white">
                <span className="font-black text-slate-900 text-sm">Total</span>
                <span className="font-black text-slate-900 text-sm">
                  ₹
                  {Math.round(computedTotal).toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="p-3 px-3 bg-green-50 flex justify-between items-center border-b border-slate-200">
                <span className="font-bold text-green-800">Payment Status</span>
                <span className="font-black text-green-700 bg-green-200/50 px-2 py-0.5 rounded border border-green-600/30 tracking-widest">
                  PAID
                </span>
              </div>


            </div>
          </div>

          <div className="mt-auto flex justify-between items-end">
            <div className="text-[10px] text-slate-400 font-medium">
              This is a computer-generated document. No signature is required.
            </div>
            <div className="text-[9px] text-slate-300">1</div>
          </div>
        </div>
  );

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Professional Toolbar */}
      <div className="p-4 flex gap-4 shrink-0 bg-white border-b border-slate-200 z-10 sticky top-0 justify-center no-print">
        <button
          onClick={onDownloadPDF}
          className="bg-slate-900 text-white rounded-lg px-6 py-2.5 flex items-center gap-2 hover:bg-slate-800 transition-all shadow-sm font-bold text-sm"
        >
          <Download size={18} /> Download PDF
        </button>
        <button
          onClick={onDownloadPNG}
          className="bg-white border border-slate-200 text-slate-700 rounded-lg px-6 py-2.5 flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm font-bold text-sm"
        >
          <ImageIcon size={18} /> Export Image
        </button>
        <button
          onClick={onPrint}
          className="bg-blue-600 text-white rounded-lg px-6 py-2.5 flex items-center gap-2 hover:bg-blue-700 transition-all shadow-sm font-bold text-sm"
        >
          <Printer size={18} /> Print Now
        </button>
      </div>

      {/* Document Canvas Area with scale */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-x-hidden overflow-y-auto custom-scrollbar flex justify-center p-6 pb-24 print:p-0 bg-slate-100/50"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            width: '794px',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div id="invoice-canvas">
            {renderInvoice()}
          </div>
        </div>
      </div>

      {/* Hidden High-Quality Download Canvas (NEVER SCALED) */}
      <div
        className="absolute left-[-9999px] top-0 overflow-hidden no-print"
        style={{ width: '794px', minHeight: '1123px', visibility: 'visible' }}
      >
        <div id="invoice-download-canvas">
          {renderInvoice()}
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
