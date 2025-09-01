import React, { useEffect, useRef, useState } from 'react';

import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import styled from 'styled-components';

import { DocxWithInfo } from './DocumentVersion';

const CompareWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: relative;
`;

const CompareContainer = styled.div`
  display: flex;
  width: 100%;
  flex: 1;
  gap: 16px;
  overflow: hidden;
`;

const ControlBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  margin-bottom: 12px;
`;

const DocumentView = styled.div`
  flex: 1;
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  overflow-y: auto;
  height: 100%;
  background: ${(props) => props.theme.antd.colorWhite};
  display: flex;
  flex-direction: column;
`;

const DocumentContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;

  section.docx {
    transform: scale(0.85);
    transform-origin: top center;
  }

  ins {
    text-decoration: none;
    background-color: #a4f7b2;
  }

  del {
    text-decoration: none;
    background-color: #f69595;
  }
`;

const DocumentHeader = styled.div`
  padding: 8px;
  margin-bottom: 8px;
  border-bottom: 1px solid ${(props) => props.theme.antd.colorBorder};
  font-weight: bold;
  position: sticky;
  top: 0;
  background: ${(props) => props.theme.antd.colorWhite};
  z-index: 1;
`;

const ScaledWrapper = styled.div`
  &:not(:has(section.docx)) {
    transform: scale(0.85);
    transform-origin: top center;
    margin-top: 2.5rem;
  }

  img {
    max-width: 100%;
    height: auto;
    display: block;
  }
`;

interface CompareResultProps {
  originalDocx: DocxWithInfo | null;
  revisedDocx: DocxWithInfo | null;
  diffContent: any;
  setContent: React.Dispatch<React.SetStateAction<string>>;
  onBack?: () => void;
  onNext?: () => void;
}

const CompareResult: React.FC<CompareResultProps> = ({
  originalDocx,
  revisedDocx,
  diffContent,
  setContent,
  onBack,
  onNext
}) => {
  const originalContentRef = useRef<HTMLDivElement>(null);
  const revisedContentRef = useRef<HTMLDivElement>(null);
  const [insertColor, setInsertColor] = useState('#58ce97'); //eslint-disable-line
  const [deleteColor, setDeleteColor] = useState('#d14758'); //eslint-disable-line

  const [hasSetContent, setHasSetContent] = useState(false);

  const cleanDiffHtml = (diff: any, type: string) => {
    const tempDiv = document.createElement('div'); //eslint-disable-line
    tempDiv.innerHTML = diff;
    const tagsToRemove = type === 'ins' ? 'ins' : 'del';
    const tags = tempDiv.querySelectorAll(tagsToRemove);
    tags.forEach((tag) => tag.remove());
    return tempDiv.innerHTML;
  };

  useEffect(() => {
    const savedInsertColor = localStorage.getItem('insertColor');
    const savedDeleteColor = localStorage.getItem('deleteColor');

    if (savedInsertColor) setInsertColor(savedInsertColor);
    if (savedDeleteColor) setDeleteColor(savedDeleteColor);

    if (originalContentRef.current) {
      originalContentRef.current.style.setProperty('--insert-color', savedInsertColor || '#58ce97');
      originalContentRef.current.style.setProperty('--delete-color', savedDeleteColor || '#d14758');
    }

    if (revisedContentRef.current) {
      revisedContentRef.current.style.setProperty('--insert-color', savedInsertColor || '#58ce97');
      revisedContentRef.current.style.setProperty('--delete-color', savedDeleteColor || '#d14758');
    }
  }, []);

  useEffect(() => {
    const originalContent = originalContentRef.current;
    const revisedContent = revisedContentRef.current;

    if (originalContent && diffContent) {
      originalContent.innerHTML = cleanDiffHtml(diffContent, 'ins');
    }

    if (revisedContent && diffContent) {
      revisedContent.innerHTML = cleanDiffHtml(diffContent, 'del');
    }
  }, [diffContent]);

  useEffect(() => {
    if (diffContent) {
      setContent(diffContent);
      setHasSetContent(true);
    }
    // eslint-disable-next-line
  }, [diffContent]);

  useEffect(() => {
    if (hasSetContent && onNext) {
      onNext();
      setHasSetContent(false);
    }
    // eslint-disable-next-line
  }, [hasSetContent]);

  const handleNext = () => {
    if (onNext) onNext();
    setContent(diffContent);
  };

  return (
    <CompareWrapper>
      <ControlBar>
        <div>
          <Button style={{ marginRight: 8 }} icon={<ArrowLeftOutlined />} onClick={onBack}>
            Back
          </Button>
        </div>
        <div>
          <Button style={{ marginRight: 8 }} icon={<ArrowRightOutlined />} onClick={() => handleNext()}>
            Next
          </Button>
        </div>
      </ControlBar>
      <CompareContainer>
        <DocumentView>
          <DocumentHeader>
            Original: {originalDocx?.docxInfo?.name || 'Document'} (Version: {originalDocx?.docxInfo?.version || 'N/A'})
          </DocumentHeader>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <ScaledWrapper>
              <DocumentContent ref={originalContentRef} className="document-content" />
            </ScaledWrapper>
          </div>
        </DocumentView>
        <DocumentView>
          <DocumentHeader>
            Revised: {revisedDocx?.docxInfo?.name || 'Document'} (Version: {revisedDocx?.docxInfo?.version || 'N/A'})
          </DocumentHeader>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <ScaledWrapper>
              <DocumentContent ref={revisedContentRef} className="document-content" />
            </ScaledWrapper>
          </div>
        </DocumentView>
      </CompareContainer>
    </CompareWrapper>
  );
};

export default CompareResult;
