'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';

// Set the PDF.js worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

interface HighlightCoordinates {
  page_no: number;
  bbox: {
    l: number; // left
    t: number; // top
    r: number; // right
    b: number; // bottom
    coord_origin?: string;
  };
  charspan?: [number, number];
}

interface PDFPreviewProps {
  pdfUrl: string | File | null;
  highlightText?: string;
  highlightCoordinates?: HighlightCoordinates | null;
  open?: boolean;
}

const PDFPreview: React.FC<PDFPreviewProps> = ({ pdfUrl, highlightText = '', highlightCoordinates = null }) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scale] = useState(1.2);
  const [loadingStatus, setLoadingStatus] = useState<string>('Initializing');
  const [highlightVersion, setHighlightVersion] = useState<number>(0);
  const [currentHighlightText, setCurrentHighlightText] = useState<string>('');
  const [currentCoordinates, setCurrentCoordinates] = useState<HighlightCoordinates | null>(null);
  const [pageHeights, setPageHeights] = useState<{ [key: number]: number }>({});
  const remainingTextRef = useRef<string>('');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pageRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // Log initial render and pdfUrl
  useEffect(() => {
    setLoadingStatus('Loading PDF...');
    return () => {
      console.log('PDFPreview unmounted, cleaning up');
    };
  }, [pdfUrl]);

  // Update highlight text and coordinates when props change
  useEffect(() => {
    if (highlightText !== currentHighlightText || highlightCoordinates !== currentCoordinates) {
      console.log('Updating highlight:', { highlightText, highlightCoordinates });
      setCurrentHighlightText(highlightText);
      setCurrentCoordinates(highlightCoordinates);

      if (highlightText && highlightText.trim().length > 0) {
        // Normalize and convert to straight apostrophes for consistent comparison
        remainingTextRef.current = normalizeText(highlightText).replace(/'/g, "'");
      } else {
        // Clear remaining text when highlight is cleared
        remainingTextRef.current = '';
      }
      setHighlightVersion((v) => v + 1); // Increment version to force re-render
    }
  }, [highlightText, highlightCoordinates, currentHighlightText, currentCoordinates]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    console.log('PDF loaded successfully, total pages:', numPages);
    setNumPages(numPages);
    setLoadingStatus('PDF loaded');
  };

  const onDocumentLoadError = (error: Error) => {
    console.error('PDF Load Error:', error.message, 'Stack:', error.stack);
    setNumPages(0);
    setLoadingStatus(`Error: ${error.message}`);
  };

  const onDocumentLoadProgress = ({ loaded, total }: { loaded: number; total: number }) => {
    setLoadingStatus(`Loading: ${Math.round((loaded / total) * 100)}%`);
  };

  const scrollToHighlight = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      // If we have coordinates, scroll to that specific page and position
      if (currentCoordinates && currentCoordinates.page_no) {
        const targetPage = currentCoordinates.page_no;
        const pageElement = pageRefs.current[targetPage];

        if (pageElement) {
          pageElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
          return;
        }
      }

      // Fallback to text-based highlighting
      const highlightElements = document.querySelectorAll('.hilight, .coordinate-highlight');
      if (highlightElements.length > 0 && highlightElements[0]) {
        highlightElements[0].scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }, 0); // Increased timeout to ensure rendering is complete
  }, [currentCoordinates]);

  const onPageLoadSuccess = useCallback(
    (pageNumber: number, page: any) => {
      // Store page height for coordinate conversion
      const pageHeight = page.view[3]; // PDF page height in points
      setPageHeights((prev) => ({ ...prev, [pageNumber]: pageHeight }));

      // Store reference to the page element
      setTimeout(() => {
        const pageElement = document.querySelector(`[data-page-number="${pageNumber}"]`) as HTMLDivElement;
        if (pageElement) {
          pageRefs.current[pageNumber] = pageElement;
        }

        // Only scroll if this is the target page or if we don't have coordinates
        if (!currentCoordinates || currentCoordinates.page_no === pageNumber) {
          scrollToHighlight();
        }
      }, 100);
    },
    [scrollToHighlight, currentCoordinates]
  );

  const onItemError = useCallback((error: Error) => {
    console.error('Page load error:', error.message);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const normalizeText = (text: string): string => {
    return text
      .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035\u0060\u00B4]/g, "'") // Various apostrophes and acute accents
      .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"') // Various quotation marks
      .replace(/[\u2013\u2014]/g, '-') // En dash and em dash to hyphen
      .replace(/\u00A0/g, ' ') // Non-breaking space to regular space
      .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
      .trim();
  };

  const normalizeForComparison = (text: string, targetText: string): string => {
    let normalized = normalizeText(text);

    // If target text contains straight apostrophe and current text doesn't have it,
    // try replacing straight apostrophe with curly apostrophe for better matching
    if (targetText.includes("'") && !normalized.includes("'")) {
      normalized = normalized.replace(/'/g, "'");
    }

    // If target text contains curly apostrophe and current text has straight,
    // replace straight with curly
    if (targetText.includes("'") && normalized.includes("'")) {
      normalized = normalized.replace(/'/g, "'");
    }

    if (targetText.includes("'") && !normalized.includes("'")) {
      normalized = normalized.replace(/"/g, "'");
    }

    if (targetText.includes("'") && !normalized.includes("'")) {
      normalized = normalized.replace(/"/g, "'");
    }

    return normalized;
  };

  const escapeRegExp = (string: string): string => {
    return string.replace(/[.*+?^${}()|[\]\\'"`,;:!@#%&<>=~_-]/g, '\\$&');
  };

  // Check if current page should be highlighted based on coordinates
  const shouldHighlightPage = (pageNumber: number): boolean => {
    if (!currentCoordinates) return true; // Fallback to text-based highlighting
    return currentCoordinates.page_no === pageNumber;
  };

  // Create coordinate overlay for a specific page
  const createCoordinateOverlay = (pageNumber: number, coords: HighlightCoordinates) => {
    const bbox = coords.bbox;
    const pageHeight = pageHeights[pageNumber] || 792; // Default to letter size height

    // Convert PDF coordinates to screen coordinates
    // Handle BOTTOMLEFT coordinate origin (most common in PDFs)
    let left = bbox.l * scale;
    let top: number;
    let width = (bbox.r - bbox.l) * scale;
    let height: number;

    if (coords.bbox.coord_origin === 'BOTTOMLEFT') {
      // Convert from bottom-left origin to top-left origin
      top = (pageHeight - bbox.t) * scale;
      height = (bbox.t - bbox.b) * scale;
    } else {
      // Assume top-left origin
      top = bbox.t * scale;
      height = (bbox.b - bbox.t) * scale;
    }

    return (
      <div
        key={`overlay-${pageNumber}-${highlightVersion}`}
        style={{
          position: 'absolute',
          left: `${left}px`,
          top: `${top}px`,
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: 'rgba(255, 255, 0, 0.4)',
          borderRadius: '2px',
          pointerEvents: 'none',
          zIndex: 10,
          boxShadow: '0 0 0 1px rgba(255, 255, 0, 0.8)'
        }}
        className="coordinate-highlight"
      />
    );
  };

  return (
    <div className="pdf-viewer relative h-full">
      <div className="document-container border border-gray-300 p-4 overflow-auto" style={{ height: '100%' }}>
        <div style={{ marginBottom: '10px', color: '#666' }}>
          {loadingStatus}
          {currentCoordinates && (
            <span style={{ marginLeft: '10px', fontSize: '12px' }}>
              (Highlighting on page {currentCoordinates.page_no})
            </span>
          )}
        </div>
        {pdfUrl ? (
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            onLoadProgress={onDocumentLoadProgress}
            loading="Loading PDF..."
          >
            {numPages && numPages > 0 ? (
              Array.from(new Array(numPages), (_, index) => {
                const pageNumber = index + 1;
                const shouldHighlight = shouldHighlightPage(pageNumber);
                const hasCoordinates = currentCoordinates && currentCoordinates.page_no === pageNumber;

                return (
                  <div
                    key={`page-container-${pageNumber}-${highlightVersion}`}
                    style={{ position: 'relative', marginBottom: '16px' }}
                  >
                    <Page
                      key={`page_${pageNumber}_${highlightVersion}`}
                      pageNumber={pageNumber}
                      scale={scale}
                      renderTextLayer={true} // Always render text layer for better compatibility
                      customTextRenderer={({ str }) => {
                        // Skip text-based highlighting if we have coordinates for this page
                        if (hasCoordinates || !highlightText || highlightText.trim().length === 0 || !shouldHighlight) {
                          return str;
                        }

                        // Use text-based highlighting when no coordinates are available

                        // Normalize both texts for comparison with smart apostrophe handling
                        const normalizedHighlightText = normalizeText(highlightText);
                        const normalizedStr = normalizeForComparison(str, highlightText);

                        // Try to find the normalized highlight text within this normalized string
                        let normalizedHighlightLower = normalizedHighlightText.toLowerCase();
                        let normalizedStrLower = normalizedStr.toLowerCase();

                        // Normalize both strings to use the same apostrophe type for consistent comparison
                        // Convert both to use straight apostrophes for reliable matching
                        normalizedHighlightLower = normalizedHighlightLower.replace(/'/g, "'");
                        normalizedStrLower = normalizedStrLower.replace(/'/g, "'");

                        // Check if the complete highlight text is in this chunk
                        if (normalizedStrLower.includes(normalizedHighlightLower)) {
                          const safeText = escapeRegExp(normalizedHighlightText);
                          const regex = new RegExp(`(${safeText})`, 'gi');
                          return str.replace(regex, (match) => `<span class='hilight'>${match}</span>`);
                        }

                        // Sequential highlighting logic for text that spans multiple nodes
                        const remainingText = remainingTextRef.current;
                        if (remainingText && remainingText.length > 0) {
                          const normalizedRemaining = normalizeForComparison(remainingText, highlightText);
                          let normalizedRemainingLower = normalizedRemaining.toLowerCase();

                          // Normalize both strings to use the same apostrophe type for consistent comparison
                          normalizedRemainingLower = normalizedRemainingLower.replace(/'/g, "'");
                          normalizedStrLower = normalizedStrLower.replace(/'/g, "'");

                          // Skip empty strings
                          if (normalizedStrLower.length === 0) {
                            return str;
                          }

                          // Check if the remaining text starts with this chunk
                          if (normalizedRemainingLower.startsWith(normalizedStrLower)) {
                            // This entire chunk should be highlighted
                            // Calculate how much to remove from remaining text based on original length
                            const originalLen = str.trim().length;
                            let consumedLen = 0;
                            for (let i = 0; i < originalLen && consumedLen < remainingText.length; i++) {
                              if (normalizeText(str.charAt(i)) === normalizeText(remainingText.charAt(consumedLen))) {
                                consumedLen++;
                              }
                            }
                            const newRemainingText = remainingText.substring(consumedLen).trim();
                            remainingTextRef.current = newRemainingText;
                            return `<span class='hilight'>${str}</span>`;
                          }

                          // Check if this chunk starts with the remaining text
                          if (normalizedStrLower.startsWith(normalizedRemainingLower)) {
                            const matchLen = normalizedRemaining.length;
                            const before = '';
                            const highlighted = str.substring(0, matchLen);
                            const after = str.substring(matchLen);
                            remainingTextRef.current = ''; // Clear remaining text
                            return `${before}<span class='hilight'>${highlighted}</span>${after}`;
                          }

                          // Check for partial overlap at the beginning
                          let maxMatch = 0;
                          for (
                            let i = 1;
                            i <= Math.min(normalizedStrLower.length, normalizedRemainingLower.length);
                            i++
                          ) {
                            if (normalizedRemainingLower.startsWith(normalizedStrLower.substring(0, i))) {
                              maxMatch = i;
                            }
                          }

                          if (maxMatch > 0 && maxMatch === normalizedStrLower.length) {
                            // Partial match - highlight this chunk and update remaining
                            const newRemainingText = remainingText.substring(maxMatch).trim();
                            remainingTextRef.current = newRemainingText;
                            return `<span class='hilight'>${str}</span>`;
                          }
                        }

                        return str;
                      }}
                      renderAnnotationLayer={false}
                      className="mb-4"
                      onRenderSuccess={(page) => onPageLoadSuccess(pageNumber, page)}
                      onRenderError={onItemError}
                      data-page-number={pageNumber}
                    />

                    {/* Render coordinate overlay if we have coordinates for this page */}
                    {hasCoordinates && currentCoordinates && createCoordinateOverlay(pageNumber, currentCoordinates)}
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                Failed to load PDF. Check console for details.
              </div>
            )}
          </Document>
        ) : (
          <div style={{ textAlign: 'center', color: '#8c8c8c' }}>No PDF file available for preview.</div>
        )}
      </div>

      {/* Add CSS for highlighting */}
      <style jsx>{`
        .hilight {
          background-color: rgba(255, 255, 0, 0.4) !important;
          padding: 2px 4px !important;
          border-radius: 2px !important;
          box-shadow: 0 0 0 1px rgba(255, 255, 0, 0.8) !important;
        }

        .coordinate-highlight {
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};

export default PDFPreview;
