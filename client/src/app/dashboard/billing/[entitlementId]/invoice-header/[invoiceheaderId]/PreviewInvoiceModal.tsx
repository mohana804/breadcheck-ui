'use client';

import React, { useState } from 'react';

import { Document, Page, pdfjs } from 'react-pdf';

import Modal from '@/components/custom/Modal';

// Set the PDF.js worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

type Props = { handleClose: () => void; open: boolean; pdfUrl: string };

const PreviewInvoiceModal: React.FC<Props> = ({ handleClose, open, pdfUrl }) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scale] = useState(1.2);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  // const zoomIn = () => {
  //   setScale((prevScale) => prevScale + 0.1);
  // };

  // const zoomOut = () => {
  //   setScale((prevScale) => Math.max(prevScale - 0.1, 0.5));
  // };

  return (
    <Modal width={750} open={open} title="Preview Invoice" onCancel={handleClose} footer={null}>
      <div className="pdf-viewer relative h-full">
        <div
          className="document-container border border-gray-300 p-4 overflow-auto"
          style={{ height: 'calc(100% - 120px)' }}
        >
          {pdfUrl ? (
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              error="An error occurred while loading the PDF."
              loading="Loading PDF..."
            >
              {Array.from(new Array(numPages), (_, index) => (
                <Page
                  key={`page_${index + 1}`}
                  pageNumber={index + 1}
                  scale={scale}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="mb-4"
                />
              ))}
            </Document>
          ) : (
            <div>Loading PDF...</div>
          )}
        </div>
        {/* <div className="footer absolute bottom-0 left-0 w-full bg-white shadow-md p-4">
          <div className="zoom-controls flex justify-center items-center">
            <Button onClick={zoomOut} disabled={scale <= 0.5} className="btn btn-secondary">
              Zoom Out
            </Button>
            <span className="mx-4">Zoom: {(scale * 100).toFixed(0)}%</span>
            <Button onClick={zoomIn} className="btn btn-secondary">
              Zoom In
            </Button>
          </div>
        </div> */}
      </div>
    </Modal>
  );
};

export default PreviewInvoiceModal;
