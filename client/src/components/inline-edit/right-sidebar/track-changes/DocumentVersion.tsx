import React, { useRef, useEffect } from 'react';

import { TrackChangesStatus, trackCommands } from '@manuscripts/track-changes-plugin';
import Image from '@tiptap/extension-image';
import { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Flex, Checkbox, Steps } from 'antd';
import axios from 'axios';
import { renderAsync } from 'docx-preview';
import HtmlDiff from 'htmldiff-js';
import styled from 'styled-components';

import { Reviewer } from '@/components/clm/contract/InlineEditModal';
import { ApiPathNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import { docGen_uri } from '@/redux/actions';
import clmAPI from '@/redux/actions/clmAPI';
import { IAgreement } from '@/types/clm';
import { getLocalStorage } from '@/utils/localStorage';

import {
  CustomTable,
  CustomTableCell,
  CustomTableHeader,
  CustomTableRow
} from '../../extensions/custom-extension/custom-table-extensions';
import { acceptAllChanges } from '../../utils/trackChangesUtils';

export const Sidebar = styled.div`
  background: ${(props) => props.theme.antd.colorWhite};
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  padding: 16px;
  height: 100%;
`;

const ChangeItem = styled.div`
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid ${({ theme }) => theme.antd.colorBorder};
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

export const SelectedCompareItem = styled(ChangeItem)<{ isSelected: boolean }>`
  border: ${(props) => (props.isSelected ? '2px solid #1890ff' : '1px solid #ddd')};
  box-shadow: ${(props) => (props.isSelected ? '0 0 8px rgba(24, 144, 255, 0.5)' : 'none')};
  cursor: pointer;
  transition: all 0.1s ease;
  position: relative;

  &:hover {
    border-color: #1890ff;
  }
`;

export const StyledCheckbox = styled(Checkbox)`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
`;

export const StyledText = styled.p`
  margin: 4px 0;
  font-size: 14px;
  color: ${({ theme }) => theme.antd.colorTextSecondary};
  line-height: 1.5;
`;

export const LabelText = styled.span`
  font-weight: bold;
  color: ${({ theme }) => theme.antd.colorText};
  margin-right: 8px;
`;

export const ValueText = styled.span`
  font-weight: normal;
  color: ${({ theme }) => theme.antd.colorPrimary};
`;

export type DocxWithInfo = {
  docxInfo: any;
  html: string;
};

type CompareSidebarProps = {
  agreements?: IAgreement[];
  editedData: any;
  compareState: {
    selectedItems: string[];
    setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>;
    compareSidebarOpen: { left: boolean; right: boolean };
    setCompareSidebarOpen: React.Dispatch<React.SetStateAction<{ left: boolean; right: boolean }>>;
    filesWithTags: Record<string, boolean>;
    setFilesWithTags: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
    isComparing: boolean;
    setIsComparing: React.Dispatch<React.SetStateAction<boolean>>;
    setShowTabs: React.Dispatch<React.SetStateAction<boolean>>;
    setShowComparisonPreview: React.Dispatch<React.SetStateAction<boolean>>;
    setShowCompareResult: React.Dispatch<React.SetStateAction<boolean>>;
    setOriginalDocx: React.Dispatch<React.SetStateAction<DocxWithInfo | null>>;
    setRevisedDocx: React.Dispatch<React.SetStateAction<DocxWithInfo | null>>;
    setDiffContent: React.Dispatch<React.SetStateAction<string | null>>;
    setIsTracking: React.Dispatch<React.SetStateAction<boolean>>;
  };
  editor: any;
  fetchAgreementComments: (id: string) => Promise<string | null>; //eslint-disable-line
  onCompareClick?: () => void;
  setLeftSidebar?: React.Dispatch<
    React.SetStateAction<{ open: boolean; type?: 'compare' | 'clause' | 'contract' | 'fields' }>
  >;

  switchRightSidebarTab?: (tab: 'version-review' | 'track-changes' | 'comments' | null) => void; //eslint-disable-line
  setContent: React.Dispatch<React.SetStateAction<string>>;
  reviewer?: Reviewer;
};

const DocumentVersion: React.FC<CompareSidebarProps> = ({
  agreements,
  editedData,
  compareState,
  editor,
  fetchAgreementComments,
  onCompareClick,
  switchRightSidebarTab,
  reviewer,
  setLeftSidebar, //eslint-disable-line
  setContent //eslint-disable-line
}) => {
  const {
    selectedItems,
    setSelectedItems,
    compareSidebarOpen, //eslint-disable-line
    setCompareSidebarOpen, //eslint-disable-line
    filesWithTags, //eslint-disable-line
    setFilesWithTags,
    isComparing, //eslint-disable-line
    setIsComparing,
    setShowTabs, //eslint-disable-line
    setShowComparisonPreview, //eslint-disable-line
    setShowCompareResult,
    setOriginalDocx,
    setRevisedDocx,
    setDiffContent,
    setIsTracking
  } = compareState;
  const dispatch = useAppDispatch();
  const bodyRef = useRef<HTMLDivElement>(document.createElement('div'));
  const styleRef = useRef<HTMLDivElement>(document.createElement('div'));

  useEffect(() => {
    const filtered =
      agreements?.filter(
        (item) =>
          item.templateType === editedData?.fileInfo?.templateType &&
          item.templateName === editedData?.fileInfo?.templateName
      ) || [];

    let reviewerEmail = undefined;
    if (reviewer) {
      try {
        reviewerEmail = typeof reviewer === 'string' ? JSON.parse(reviewer)?.email : reviewer?.email;
      } catch {
        reviewerEmail = undefined;
      }
    }
    const localEmail = localStorage.getItem('email');

    const isDraftStatus = editedData?.fileInfo?.status === 'Draft';

    if (
      (filtered.length === 1 && switchRightSidebarTab) ||
      (reviewerEmail && localEmail && reviewerEmail === localEmail && switchRightSidebarTab) ||
      (isDraftStatus && switchRightSidebarTab)
    ) {
      switchRightSidebarTab('track-changes');
    }
  }, [agreements, editedData, reviewer, switchRightSidebarTab]);

  const convertBlobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };
  const convertBlobImagesToBase64 = async (html: string): Promise<string> => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const images = Array.from(doc.querySelectorAll('img'));

    for (const img of images) {
      const src = img.src;
      if (src.startsWith('blob:')) {
        try {
          const response = await fetch(src);
          const blob = await response.blob();
          const base64 = await convertBlobToBase64(blob);
          img.src = base64;
        } catch (error) {
          console.log('Error converting blob to base64:', error);
        }
      }
    }

    return doc.documentElement.outerHTML;
  };

  const renderDocx = async (arrayBuffer: any) => {
    try {
      if (!bodyRef.current) {
        bodyRef.current = document.createElement('div');
      }
      if (!styleRef.current) {
        styleRef.current = document.createElement('div');
      }
      await renderAsync(arrayBuffer, bodyRef.current, styleRef.current, {
        className: 'docx',
        inWrapper: false
      });
      let content = bodyRef.current.innerHTML;

      content = await convertBlobImagesToBase64(content);

      return content;
    } catch (error) {
      console.log(error);
    }
  };

  const getHTMLFile = async (id: string, file: any): Promise<string | null> => {
    try {
      const token = getLocalStorage('accessToken');
      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        responseType: 'blob',
        url: `${docGen_uri}/download-agreement/${id}`
      });

      if (file.fileType === 'docx') {
        const htmlContent = await renderDocx(response.data);
        return htmlContent ?? null;
      }

      return null;
    } catch (error: any) {
      return null;
    }
  };

  const hasInsOrDelTags = (html: string): boolean => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      const hasIns = doc.querySelector('ins') !== null;
      const hasDel = doc.querySelector('del') !== null;

      return hasIns || hasDel;
    } catch (error) {
      return false;
    }
  };
  const handleSelectItem = (id: string) => {
    setSelectedItems((prev) => {
      if (prev.includes(id)) {
        return prev.filter((itemId) => itemId !== id);
      }
      if (prev.length === 2) {
        return [prev[0], id];
      }
      return [...prev, id];
    });
  };
  const getAgreementHtml = async (fileData: any, file: any) => {
    if (fileData?.latestItem) {
      return await fetchAgreementComments(fileData.latestItem.id);
    }
    return await getHTMLFile(file.id, file);
  };

  const shouldProcessWithEditor = (fileData: any, file: any) => {
    return !fileData?.latestItem && file.fileType === 'docx';
  };
  const fetchAgreementData = async (agreementId: string) => {
    return await dispatch(
      clmAPI.endpoints.getCommentsByAgreementId.initiate({
        pathName: ApiPathNames.DocGen.agreement_comments,
        agreementId
      })
    ).unwrap();
  };

  const processHtmlThroughTempEditor = async (html: string): Promise<string> => {
    const tempDiv = document.createElement('div');
    tempDiv.style.display = 'none';
    document.body.appendChild(tempDiv);
    try {
      const tempEditor = new Editor({
        element: tempDiv,
        extensions: [
          StarterKit,
          Image.configure({
            inline: false,
            allowBase64: true
          }),
          CustomTable.configure({ resizable: false }),
          CustomTableRow,
          CustomTableHeader,
          CustomTableCell
        ],
        content: html,
        editable: false
      });

      await new Promise((resolve) => setTimeout(resolve, 100));

      const processedHtml = tempEditor.getHTML();

      tempEditor.destroy();
      document.body.removeChild(tempDiv);

      return processedHtml;
    } catch (error) {
      if (tempDiv.parentNode) {
        document.body.removeChild(tempDiv);
      }
      console.log('Error processing HTML through temp editor:', error);
      return html;
    }
  };

  const saveEditorHtmlToLocal = (editor: any) => {
    if (!editor) return;
    const html = editor.getHTML();
    localStorage.setItem('editorHtml', html);
    localStorage.setItem('isReviewingVersion', 'true');
  };

  const handleCompare = async () => {
    saveEditorHtmlToLocal(editor);
    if (selectedItems.length !== 2) return;
    setIsComparing(true);
    try {
      const compareItems =
        agreements?.filter(
          (item) =>
            item.templateType === editedData?.fileInfo?.templateType &&
            item.templateName === editedData?.fileInfo?.templateName
        ) || [];
      const [firstId, secondId] = selectedItems;
      const firstFile = compareItems.find((item) => item.id === firstId);
      const secondFile = compareItems.find((item) => item.id === secondId);
      if (!firstFile || !secondFile) throw new Error('File not found');
      // Fetch data in parallel
      const [firstFileData, secondFileData] = await Promise.all([
        fetchAgreementData(firstFile.id),
        fetchAgreementData(secondFile.id)
      ]); // Fetch HTML in parallel
      const [firstHtml, secondHtml] = await Promise.all([
        getAgreementHtml(firstFileData, firstFile),
        getAgreementHtml(secondFileData, secondFile)
      ]);
      if (!firstHtml || !secondHtml) throw new Error('Cannot get file content');

      const processedFirstHtml = shouldProcessWithEditor(firstFileData, firstFile)
        ? await processHtmlThroughTempEditor(firstHtml)
        : firstHtml;
      const processedSecondHtml = shouldProcessWithEditor(secondFileData, secondFile)
        ? await processHtmlThroughTempEditor(secondHtml)
        : secondHtml;

      setOriginalDocx({ docxInfo: firstFile, html: processedFirstHtml });
      setRevisedDocx({ docxInfo: secondFile, html: processedSecondHtml });

      if (onCompareClick) onCompareClick();

      const [firstFileHasTags, secondFileHasTags] = [
        hasInsOrDelTags(processedFirstHtml),
        hasInsOrDelTags(processedSecondHtml)
      ];

      setFilesWithTags((prev) => ({
        ...prev,
        [firstFile.id]: firstFileHasTags,
        [secondFile.id]: secondFileHasTags
      }));

      let firstHtmlForDiff = processedFirstHtml;
      let secondHtmlForDiff = processedSecondHtml;

      if (firstFileHasTags || secondFileHasTags) {
        firstHtmlForDiff = firstFileHasTags ? acceptAllChanges(processedFirstHtml) : processedFirstHtml;
        secondHtmlForDiff = secondFileHasTags ? acceptAllChanges(processedSecondHtml) : processedSecondHtml;
      }

      const diffHtml = HtmlDiff.execute(firstHtmlForDiff, secondHtmlForDiff);
      setIsTracking(false);
      trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
      editor.commands.clearContent();
      setDiffContent(diffHtml);
      setShowCompareResult(true);
      if (switchRightSidebarTab) switchRightSidebarTab(null);
    } catch (error) {
      console.log('Error in handleCompare:', error);
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="h-full">
      <Flex className="w-full flex-col" align="start" gap={8}>
        <Steps
          percent={60}
          size="small"
          items={[
            {
              title: 'Select Versions'
            },
            {
              title: 'Review Changes'
            }
          ]}
        />
        <Flex vertical>
          <p>Please select two files to compare.</p>
          <Button className="w-1/2" disabled={selectedItems.length !== 2} onClick={() => handleCompare()}>
            Compare Files
          </Button>
        </Flex>
      </Flex>
      <div className="mt-4 overflow-auto pr-[10px] h-full">
        {agreements
          ?.filter(
            (item) =>
              item.templateType === editedData?.fileInfo?.templateType &&
              item.templateName === editedData?.fileInfo?.templateName &&
              item.version !== 0
          )
          .map((item: any, index: any) => (
            <SelectedCompareItem
              key={index}
              isSelected={selectedItems.includes(item.id)}
              onClick={() => handleSelectItem(item.id)}
            >
              <div>
                <StyledCheckbox
                  checked={selectedItems.includes(item.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectItem(item.id);
                  }}
                />
                <StyledText>
                  <LabelText>Name:</LabelText>
                  <ValueText>{item?.name}</ValueText>
                </StyledText>
              </div>
              <StyledText>
                <LabelText>Version:</LabelText>
                <ValueText>{item?.version}</ValueText>
              </StyledText>

              <StyledText>
                <LabelText>Created Date:</LabelText>
                <ValueText>{new Date(item?.createdDate).toLocaleString()}</ValueText>
              </StyledText>
              <StyledText>
                <LabelText>Created By:</LabelText>
                <ValueText>{item?.createdBy}</ValueText>
              </StyledText>
            </SelectedCompareItem>
          ))}
      </div>
    </div>
  );
};

export default DocumentVersion;
