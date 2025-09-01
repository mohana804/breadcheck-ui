'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

// Dynamic import for docx-preview to avoid SSR issues
let renderAsync: any = null;

const initDocxPreview = async () => {
  if (!renderAsync && typeof window !== 'undefined') {
    try {
      const docxPreview = await import('docx-preview');
      renderAsync = docxPreview.renderAsync;
    } catch (error) {
      console.error('Failed to load docx-preview:', error);
    }
  }
  return renderAsync;
};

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

interface DOCXPreviewProps {
  docxUrl: string | File | null;
  highlightText?: string;
  highlightCoordinates?: HighlightCoordinates | null;
  open?: boolean;
}

const DOCXPreview: React.FC<DOCXPreviewProps> = ({ 
  docxUrl, 
  highlightText = '' 
}) => {
  const [loadingStatus, setLoadingStatus] = useState<string>('Initializing');
  const [highlightVersion, setHighlightVersion] = useState<number>(0);
  const [currentHighlightText, setCurrentHighlightText] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Log initial render and docxUrl
  useEffect(() => {
    setLoadingStatus('Loading DOCX...');
    return () => {
      console.log('DOCXPreview unmounted, cleaning up');
    };
  }, [docxUrl]);

  // Update highlight text when props change (coordinates not used for DOCX)
  useEffect(() => {
    if (highlightText !== currentHighlightText) {
      console.log('Updating DOCX highlight text:', highlightText);
      setCurrentHighlightText(highlightText);
      // Note: highlightCoordinates are ignored for DOCX files as we use text-based highlighting
      
      setHighlightVersion((v) => v + 1); // Increment version to force re-render
    }
  }, [highlightText, currentHighlightText]);

  const normalizeText = (text: string): string => {
    return text
      .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035\u0060\u00B4]/g, "'") // Various apostrophes and acute accents
      .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"') // Various quotation marks
      .replace(/[\u2013\u2014]/g, '-') // En dash and em dash to hyphen
      .replace(/\u00A0/g, ' ') // Non-breaking space to regular space
      .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
      .trim();
  };


  const escapeRegExp = (string: string): string => {
    return string.replace(/[.*+?^${}()|[\]\\'"`,;:!@#%&<>=~_-]/g, '\\$&');
  };

  const highlightTextInContainer = useCallback(() => {
    if (!containerRef.current || !currentHighlightText || currentHighlightText.trim().length === 0) {
      return;
    }

    const searchText = currentHighlightText.trim();
    console.log('🔍 DOCX Highlighting (InlineEditModal approach)');
    console.log('Search text:', `"${searchText}"`);

    try {
      // Remove existing highlights first
      const existingHighlights = containerRef.current.querySelectorAll('.docx-hilight');
      existingHighlights.forEach(el => {
        const parent = el.parentNode;
        if (parent && el.textContent) {
          parent.replaceChild(document.createTextNode(el.textContent), el);
          parent.normalize();
        }
      });

      let found = false;

      // Method 1: Paragraph-based highlighting (like InlineEditModal)
      // Find paragraphs that contain the search text
      const paragraphs = containerRef.current.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6');
      console.log(`Found ${paragraphs.length} potential paragraphs to search`);

      paragraphs.forEach((paragraph, index) => {
        const paragraphText = paragraph.textContent || '';
        const normalizedParagraphText = normalizeText(paragraphText).toLowerCase();
        const normalizedSearchText = normalizeText(searchText).toLowerCase();

        // Check if this paragraph contains the search text
        const containsText = normalizedParagraphText.includes(normalizedSearchText);
        
        if (containsText) {
          console.log(`✅ Found text in paragraph ${index}:`, paragraphText.substring(0, 100));
          
          // Highlight the specific text within the paragraph (not entire paragraph)
          const innerHTML = paragraph.innerHTML;
          
          // Try different highlighting strategies
          let highlighted = false;
          
          // Strategy 1: Exact case-insensitive match
          const exactRegex = new RegExp(`(${escapeRegExp(searchText)})`, 'gi');
          if (exactRegex.test(innerHTML)) {
            paragraph.innerHTML = innerHTML.replace(exactRegex, '<span class="docx-hilight">$1</span>');
            highlighted = true;
            found = true;
            console.log('✅ Applied exact match highlighting');
          }
          // Strategy 2: Normalized text match
          else {
            const normalizedRegex = new RegExp(`(${escapeRegExp(normalizeText(searchText))})`, 'gi');
            if (normalizedRegex.test(innerHTML)) {
              paragraph.innerHTML = innerHTML.replace(normalizedRegex, '<span class="docx-hilight">$1</span>');
              highlighted = true;
              found = true;
              console.log('✅ Applied normalized match highlighting');
            }
            // Strategy 3: Flexible whitespace match
            else {
              const flexibleRegex = new RegExp(`(${escapeRegExp(searchText).replace(/\s+/g, '\\s+')})`, 'gi');
              if (flexibleRegex.test(innerHTML)) {
                paragraph.innerHTML = innerHTML.replace(flexibleRegex, '<span class="docx-hilight">$1</span>');
                highlighted = true;
                found = true;
                console.log('✅ Applied flexible whitespace highlighting');
              }
            }
          }

          // If none of the above worked, try word-by-word highlighting within this paragraph
          if (!highlighted) {
            console.log('🔄 Trying word-by-word highlighting in paragraph', index);
            const words = searchText.split(/\s+/).filter(w => w.length > 2);
            let modifiedHTML = innerHTML;
            let wordsHighlighted = 0;

            words.forEach(word => {
              const wordRegex = new RegExp(`\\b(${escapeRegExp(word)})\\b`, 'gi');
              if (wordRegex.test(modifiedHTML)) {
                modifiedHTML = modifiedHTML.replace(wordRegex, '<span class="docx-hilight docx-hilight-partial">$1</span>');
                wordsHighlighted++;
              }
            });

            if (wordsHighlighted > 0) {
              paragraph.innerHTML = modifiedHTML;
              found = true;
              console.log(`✅ Applied word-by-word highlighting: ${wordsHighlighted}/${words.length} words`);
            }
          }
        }
      });

      // Method 2: Cross-element text highlighting (fallback)
      if (!found) {
        console.log('🔄 Paragraph method failed, trying cross-element approach...');
        
        // Get all text content and check if text exists at all
        const allText = containerRef.current.textContent || '';
        const normalizedAllText = normalizeText(allText).toLowerCase();
        const normalizedSearchText = normalizeText(searchText).toLowerCase();
        
        if (normalizedAllText.includes(normalizedSearchText)) {
          console.log('✅ Text exists in document, applying innerHTML-based highlighting');
          
          // Try innerHTML replacement on the entire container
          const containerHTML = containerRef.current.innerHTML;
          const patterns = [
            { name: 'exact', pattern: escapeRegExp(searchText), flags: 'g' },
            { name: 'case-insensitive', pattern: escapeRegExp(searchText), flags: 'gi' },
            { name: 'flexible-whitespace', pattern: escapeRegExp(searchText).replace(/\s+/g, '\\s+'), flags: 'gi' },
            { name: 'normalized', pattern: escapeRegExp(normalizeText(searchText)), flags: 'gi' }
          ];

          for (const { name, pattern, flags } of patterns) {
            const regex = new RegExp(`(${pattern})`, flags);
            if (regex.test(containerHTML)) {
              const highlightedHTML = containerHTML.replace(regex, '<span class="docx-hilight">$1</span>');
              containerRef.current.innerHTML = highlightedHTML;
              found = true;
              console.log(`✅ Container-level highlighting successful with ${name} pattern`);
              break;
            }
          }
        } else {
          console.log('❌ Text not found in document at all');
        }
      }

      // Scroll to first highlight if found
      if (found) {
        setTimeout(() => {
          const firstHighlight = containerRef.current?.querySelector('.docx-hilight');
          if (firstHighlight) {
            // Scroll to show the highlighted element in the center
            firstHighlight.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
              inline: 'center'
            });
            console.log('✅ Scrolled to highlighted text');
          }
        }, 100);
      } else {
        console.log('❌ All highlighting methods failed');
        console.log('Search text:', `"${searchText}"`);
        console.log('Container text length:', containerRef.current.textContent?.length || 0);
      }

    } catch (error) {
      console.error('❌ Error in DOCX highlighting:', error);
    }
  }, [currentHighlightText]);

  const scrollToHighlight = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      highlightTextInContainer();
    }, 500); // Wait for DOCX to fully render
  }, [highlightTextInContainer]);

  const loadDocx = useCallback(async () => {
    if (!docxUrl || !containerRef.current) {
      return;
    }

    try {
      setLoadingStatus('Loading DOCX...');
      
      // Initialize the docx-preview library
      const docxRenderer = await initDocxPreview();
      if (!docxRenderer) {
        throw new Error('Failed to load docx-preview library');
      }
      
      let arrayBuffer: ArrayBuffer;

      if (typeof docxUrl === 'string') {
        // Handle blob URL or regular URL
        const response = await fetch(docxUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch DOCX: ${response.statusText}`);
        }
        arrayBuffer = await response.arrayBuffer();
      } else {
        // Handle File object
        arrayBuffer = await docxUrl.arrayBuffer();
      }

      // Clear container
      containerRef.current.innerHTML = '';

      // Render DOCX with proper error handling
      try {        
        await docxRenderer(arrayBuffer, containerRef.current, undefined, {
          className: 'docx-content',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          ignoreLastRenderedPageBreak: true,
          experimental: false,
          trimXmlDeclaration: true,
          useBase64URL: false,
          useMathMLPolyfill: false,
          showChanges: false,
          showComments: false,
          showRevisions: false,
          convertInches: true,
          debug: false
        });
      } catch (renderError) {
        console.error('DOCX Render Error:', renderError);
        throw new Error(`Failed to render DOCX: ${renderError instanceof Error ? renderError.message : 'Rendering failed'}`);
      }

      setLoadingStatus('DOCX loaded');
      
      // Apply highlighting after a short delay to ensure content is rendered
      setTimeout(() => {
        scrollToHighlight();
      }, 100);

    } catch (error) {
      console.error('DOCX Load Error:', error);
      setLoadingStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      // Show a more user-friendly error in the container
      if (containerRef.current) {
        containerRef.current.innerHTML = `
          <div style="text-align: center; color: #ff6b35; padding: 40px;">
            <div style="font-size: 18px; margin-bottom: 10px;">⚠️ Failed to load DOCX</div>
            <div style="font-size: 14px; color: #666;">${error instanceof Error ? error.message : 'Unknown error occurred'}</div>
            <div style="font-size: 12px; color: #999; margin-top: 10px;">Please ensure the file is a valid DOCX document.</div>
          </div>
        `;
      }
    }
  }, [docxUrl, scrollToHighlight]);

  // Load DOCX when URL changes
  useEffect(() => {
    loadDocx();
  }, [loadDocx]);

  // Re-apply highlighting when highlight text changes
  useEffect(() => {
    if (currentHighlightText && containerRef.current?.innerHTML) {
      scrollToHighlight();
    }
  }, [currentHighlightText, highlightVersion, scrollToHighlight]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="docx-viewer relative h-full">
      <div className="document-container border border-gray-300 p-4 overflow-auto" style={{ height: '100%' }}>
        <div style={{ marginBottom: '10px', color: '#666' }}>
          {loadingStatus}
          {currentHighlightText && (
            <span style={{ marginLeft: '10px', fontSize: '12px' }}>
            </span>
          )}
        </div>
        
        {docxUrl ? (
          <div 
            ref={containerRef} 
            className="docx-container"
            style={{ 
              minHeight: '400px',
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '4px'
            }}
          />
        ) : (
          <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
            No DOCX file available for preview.
          </div>
        )}
      </div>

      {/* Add global styles for DOCX preview */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .docx-hilight {
            background-color: rgba(255, 255, 0, 0.4) !important;
            padding: 2px 4px !important;
            border-radius: 2px !important;
            box-shadow: 0 0 0 1px rgba(255, 255, 0, 0.8) !important;
          }

          .docx-hilight-partial {
            background-color: rgba(255, 255, 0, 0.3) !important;
            padding: 2px 4px !important;
            border-radius: 2px !important;
            box-shadow: 0 0 0 1px rgba(255, 255, 0, 0.6) !important;
          }

          .docx-container {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }

          .docx-container p {
            margin-bottom: 1em;
          }

          .docx-container h1, .docx-container h2, .docx-container h3, 
          .docx-container h4, .docx-container h5, .docx-container h6 {
            margin-top: 1.5em;
            margin-bottom: 0.5em;
            font-weight: bold;
          }

          .docx-container table {
            border-collapse: collapse;
            width: 100%;
            margin: 1em 0;
          }

          .docx-container table td, .docx-container table th {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }

          .docx-container table th {
            background-color: #f5f5f5;
            font-weight: bold;
          }

          .docx-container ul, .docx-container ol {
            margin: 1em 0;
            padding-left: 2em;
          }

          .docx-container li {
            margin-bottom: 0.5em;
          }

          .docx-container img {
            max-width: 100%;
            height: auto;
            margin: 1em 0;
          }
        `
      }} />
    </div>
  );
};

export default DOCXPreview;