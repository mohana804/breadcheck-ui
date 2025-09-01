'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import type { RenderHighlightsProps } from '@react-pdf-viewer/highlight';
import { highlightPlugin, Trigger } from '@react-pdf-viewer/highlight';
import * as pdfjsLib from 'pdfjs-dist';
import { TextItem } from 'pdfjs-dist/types/src/display/api';

type SelectedArea = {
  pageIndex: number;
  top: number;
  left: number;
  height: number;
  width: number;
  keyword: string;
};

type Props = {
  pdfUrl: string;
  highlightTexts: string[];
  // eslint-disable-next-line no-unused-vars
  onCopyHighLightText?: (text: string) => void | undefined;
};

const PdfViewer: React.FC<Props> = ({ pdfUrl, highlightTexts, onCopyHighLightText }) => {
  const viewerBoundaryRef = useRef<HTMLDivElement>(null);
  const contextMenuRef = useRef<HTMLUListElement>(null);
  const [searchTexts, setSearchTexts] = useState<string[]>(highlightTexts);
  const [content, setContent] = useState<Uint8Array | null>(null);
  const [highlightAreas, setHighlightAreas] = useState<SelectedArea[]>([]);
  const [contextMenu, setContextMenu] = useState<{ top: number; left: number; highlight: SelectedArea } | null>(null);

  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  useEffect(() => {
    setSearchTexts(highlightTexts);
  }, [highlightTexts]);

  const getPdfContent = useCallback(async () => {
    if (!pdfUrl) {
      return;
    }
    const response = await fetch(pdfUrl);
    const arrayBuffer: ArrayBuffer = await response.arrayBuffer();
    const content = new Uint8Array(arrayBuffer);
    setContent(content);
  }, [pdfUrl]);

  useEffect(() => {
    getPdfContent();
  }, [getPdfContent]);

  const fetchTextAreas = useCallback(async () => {
    if (!content) {
      return;
    }

    if (searchTexts.length === 0) {
      return;
    }

    const pdf = await pdfjsLib.getDocument(content).promise;
    const numPages = pdf.numPages;
    const areas: SelectedArea[] = [];

    const getArea = (item: TextItem, viewPort: pdfjsLib.PageViewport, index: number, key: string) => ({
      pageIndex: index - 1,
      top: ((viewPort.height - item.transform[5] - item.transform[0] + 2) / viewPort.height) * 100,
      left: ((item.transform[4] - 1) / viewPort.width) * 100,
      height: (item.height / viewPort.height) * 100,
      width: ((item.width + 2) / viewPort.width) * 100,
      keyword: key
    });

    const recursiveSearch = (
      searchText: string,
      currentText: string,
      index: number,
      textItems: TextItem[],
      matchIndexes: { index: number; text: string }[]
    ) => {
      if (index >= textItems.length) {
        return false;
      }

      if (!textItems[index].str.trim()) {
        return false;
      }

      if (searchText.startsWith(currentText + textItems[index].str)) {
        matchIndexes.push({ index, text: searchText });
        recursiveSearch(searchText, currentText + textItems[index].str, index + 1, textItems, matchIndexes);
        return true;
      }

      if (searchText.startsWith(currentText + ', ' + textItems[index].str)) {
        matchIndexes.push({ index, text: searchText });
        recursiveSearch(searchText, currentText + ', ' + textItems[index].str, index + 1, textItems, matchIndexes);
        return true;
      }

      if (searchText.startsWith(currentText + ' ' + textItems[index].str)) {
        matchIndexes.push({ index, text: searchText });
        recursiveSearch(searchText, currentText + ' ' + textItems[index].str, index + 1, textItems, matchIndexes);
        return true;
      }
    };

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const viewPort = page.getViewport({ scale: 1 });
      const matchIndexes: { index: number; text: string }[] = [];
      const textItems = textContent.items.filter((item) => 'str' in item) as TextItem[];

      for (let index = 0; index < textItems.length; index++) {
        const item = textItems[index];
        if (matchIndexes.find((i) => i.index === index)) {
          areas.push(getArea(item, viewPort, i, matchIndexes.find((i) => i.index === index)?.text ?? ''));
          continue;
        }

        if (searchTexts.find((text) => item.str.localeCompare(text, undefined, { sensitivity: 'base' }) === 0)) {
          matchIndexes.push({ index, text: item.str });
          areas.push(getArea(item, viewPort, i, item.str));
          continue;
        }

        const text = searchTexts.find((text) => item.str.trim() && text.startsWith(item.str));
        if (text) {
          const result = recursiveSearch(text, item.str, index + 1, textItems, matchIndexes);
          if (result) {
            matchIndexes.push({ index, text: text });
            areas.push(getArea(item, viewPort, i, text));
          }
          continue;
        }
      }
    }
    setHighlightAreas(areas);
  }, [content, searchTexts]);

  useEffect(() => {
    if (content) {
      fetchTextAreas();
    }
  }, [content, fetchTextAreas]);

  const ContextMenu = ({
    top,
    left,
    options,
    onSelect
  }: {
    top: number;
    left: number;
    options: { label: string }[];
    // eslint-disable-next-line no-unused-vars
    onSelect: (option: { label: string }) => void;
  }) => (
    <ul
      ref={contextMenuRef}
      style={{
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        backgroundColor: '#ffffe0',
        listStyle: 'none',
        padding: '0px 8px',
        boxShadow: '0px 0px 10px rgba(0,0,0,0.2)',
        borderRadius: '1px',
        zIndex: 1000,
        cursor: 'pointer',
        border: '1px solid #d3d3d3'
      }}
    >
      {options.map((option, index) => (
        <li key={index} onClick={() => onSelect(option)}>
          {option.label}
        </li>
      ))}
    </ul>
  );

  const handleContextMenu = (event: any, highlight: SelectedArea) => {
    event.preventDefault();
    const boundary = viewerBoundaryRef?.current?.getBoundingClientRect();
    if (!boundary) {
      return;
    }
    const left = event.clientX - boundary.left;
    const top = event.clientY - boundary.top;
    setContextMenu({
      top,
      left,
      highlight
    });
  };

  const handleOptionSelect = (option: { label: string }) => {
    if (option.label === 'Copy') {
      const copyText = contextMenu?.highlight?.keyword ?? '';
      onCopyHighLightText?.(copyText);
    }
    setContextMenu(null);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (contextMenuRef.current && !contextMenuRef.current.contains(event.target as Node)) {
      setContextMenu(null);
    }
  };

  useEffect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const renderHighlights = (props: RenderHighlightsProps) => {
    return (
      <div>
        {highlightAreas
          .filter((area) => area.pageIndex === props.pageIndex)
          .map((area, idx) => (
            <div
              key={idx}
              className="highlight-area"
              onContextMenu={(e) => handleContextMenu(e, area)}
              style={Object.assign(
                {},
                {
                  background: 'yellow',
                  opacity: 0.4,
                  zIndex: 100
                },
                // Calculate the position
                // to make the highlight area displayed at the desired position
                // when users zoom or rotate the document
                props.getCssProperties(area, props.rotation)
              )}
            />
          ))}
      </div>
    );
  };

  const highlightPluginInstance = highlightPlugin({
    renderHighlights,
    trigger: Trigger.None
  });

  return (
    <div ref={viewerBoundaryRef} style={{ position: 'relative' }} className="w-full h-full">
      {contextMenu && (
        <ContextMenu
          top={contextMenu.top}
          left={contextMenu.left}
          options={[{ label: 'Copy' }]}
          onSelect={handleOptionSelect}
        />
      )}
      <Worker workerUrl="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js">
        <div
          style={{
            height: '750px',
            width: '100%',
            marginLeft: 'auto',
            marginRight: 'auto'
          }}
        >
          {content && <Viewer fileUrl={content} plugins={[defaultLayoutPluginInstance, highlightPluginInstance]} />}
        </div>
      </Worker>
    </div>
  );
};

export default PdfViewer;
