import React, { useCallback, useEffect, useRef, useState } from 'react';

import { FileTextOutlined, MenuFoldOutlined, MenuUnfoldOutlined, SignatureOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, theme, Input } from 'antd';
import { find } from 'lodash';
import { Document, Page, pdfjs } from 'react-pdf';
import styled from 'styled-components';
import { v4 as uuidV4 } from 'uuid';

import CollapseBox from '@/components/common/form/CollapseBox';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import ResizableBox from '@/components/common/ResizableBox';
import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetAllRbacObjectsQuery, usePostClmObjectMutation } from '@/redux/actions';

import DocumentSignatureModal from './DocumentSignature';
import HtmlFieldCreator from './HtmlFieldCreator';
import RecipientManager from './RecipientManager';
import { processHtmlForDocuSign } from '../../../utils/htmlUtils';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

export type ElementData = {
  id: string;
  content: string;
  recipientId: number;
  routingOrder: number;
  pageNumber: number;
  xPosition: number;
  yPosition: number;
  type?: 'text' | 'image' | 'field';
  fieldType: string;
  assignedId: string;
  assignedType: 'customer' | 'serviceProvider';
  name?: string;
  email?: string;
};

const PreviewFile = styled('div')<{ $isHtml?: boolean }>`
  display: ${(props) => (props.$isHtml ? 'block' : 'flex')};
  justify-content: center;
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  position: relative;
  padding: 20px;
  background: white;
  width: 100%;
  overflow: auto;

  .signature-placeholder {
    border: 1px solid ${(props) => props.theme.antd.colorBorder};
    border-radius: 4px;
    padding: 4px;
  }

  section {
    padding: 0px !important;
    header {
      margin-top: 0px !important;
    }
  }
`;

const PdfOverlay = styled('div')`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }
`;

const Sidebar = styled('div')`
  background: ${(props) => props.theme.antd.colorWhite};
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  padding: 16px;
  height: 100%;
`;

const SidebarItem = styled('div')<{ $type: 'customer' | 'serviceProvider' }>`
  display: flex;
  align-items: center;
  padding: 8px;
  margin-bottom: 8px;
  background: ${(props) =>
    props.$type === 'customer' ? props.theme.antd.colorPrimaryBg : props.theme.antd.colorOrangeBG};
  border: 1px solid
    ${(props) =>
      props.$type === 'customer' ? props.theme.antd.colorPrimaryBorder : props.theme.antd.colorOrangeBGHover};
  border-radius: 4px;
  cursor: grab;
  user-select: none;
  &:hover {
    border-color: ${(props) =>
      props.$type === 'customer' ? props.theme.antd.colorPrimaryBorder : props.theme.antd.colorOrangeBGHover};
    background: ${(props) =>
      props.$type === 'customer' ? props.theme.antd.colorPrimaryBGHover : props.theme.antd.colorOrangeBGHover};
  }
`;

const IconBox = styled('div')<{ $type: 'customer' | 'serviceProvider' }>`
  padding: 5px;
  border-radius: 5px;
  color: ${(props) => (props.$type === 'customer' ? props.theme.antd.colorPrimary : props.theme.antd.colorOrange)};
  background: ${(props) =>
    props.$type === 'customer' ? props.theme.antd.colorPrimaryBg : props.theme.antd.colorOrangeBG};
  margin-right: 8px;
`;

const SidebarGrid = styled('div')`
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 8px;
  width: 150px;
`;

const AddCustomUserButton = styled.button`
  width: 100%;
  margin-top: 8px;
  padding: 8px 0;
  background: linear-gradient(90deg, #f7e8ff 0%, #ffe8f0 100%);
  border: 1.5px solid #c54596;
  border-radius: 8px;
  color: #c54596;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition:
    background 0.2s,
    box-shadow 0.2s;
  box-shadow: 0 2px 8px rgba(197, 69, 150, 0.08);
  &:hover {
    background: linear-gradient(90deg, #ffe8f0 0%, #f7e8ff 100%);
    box-shadow: 0 4px 16px rgba(197, 69, 150, 0.12);
  }
`;

type Props = {
  editedData: any;
  open: boolean;
  onClose: () => any;
  onRefetchData: any;
};

export const stringToColor = (str: string, type?: 'customer' | 'serviceProvider') => {
  const input = `${type || ''}-${str}`;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = input.charCodeAt(i) + ((hash << 5) - hash);
  }

  if (type === 'customer') {
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 60%, 85%)`;
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue},85%, 65%)`;
};

const PreviewFileModal: React.FC<Props> = ({ editedData, open, onClose, onRefetchData }) => {
  const [form] = Form.useForm();
  const { token }: any = theme.useToken();

  const [expand, setExpand] = useState({ left: true, right: true });
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState(1);
  const [elementsByPage, setElementsByPage] = useState<{ [key: number]: ElementData[] }>({});
  const [editingElement, setEditingElement] = useState<{ element: ElementData | null; page: number }>({
    element: null,
    page: 1
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [openSignatureModal, setOpenSignatureModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  const [htmlContent, setHtmlContent] = useState<string>('');
  const [fieldIndexes, setFieldIndexes] = useState<{ [key: string]: number }>({});
  const [selectedFieldTag, setSelectedFieldTag] = useState<string | undefined>(undefined);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [useRouting, setUseRouting] = useState(true);
  const [recipientOrders, setRecipientOrders] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const [customUsers, setCustomUsers] = useState<any[]>([]);
  const [showCustomUserInput, setShowCustomUserInput] = useState(false);
  const [customUserName, setCustomUserName] = useState('');
  const [customUserEmail, setCustomUserEmail] = useState('');

  const contentRef = useRef<HTMLDivElement>(null);
  const pdfOverlayRef = useRef<HTMLDivElement>(null);
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const [sendESign] = usePostClmObjectMutation();

  const allUsers = React.useMemo(
    () => [...(allUsersQuery?.data || []), ...customUsers],
    [allUsersQuery?.data, customUsers]
  );

  const handleOrderChange = useCallback((recipientId: string, order: number) => {
    setRecipientOrders((prev) => ({
      ...prev,
      [recipientId]: order.toString()
    }));
  }, []);

  const generateItem = (id: string, name: string, content: string, type: 'customer' | 'serviceProvider') => ({
    id,
    name,
    content,
    icon: id === 'signature' ? <SignatureOutlined /> : <FileTextOutlined />,
    type
  });

  const fieldItems = ['name', 'title', 'email', 'signature', 'date'].map((id) => {
    const name = id
      .split('-')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ');

    return generateItem(
      id,
      name,
      id === 'signature' ? '<div class="signature-placeholder">Sign</div>' : `<div>${name}</div>`,
      'customer'
    );
  });

  useEffect(() => {
    if (editedData?.html) {
      setHtmlContent(editedData.html);
    }
  }, [editedData?.html]);

  useEffect(() => {
    if (open) {
      setShowCustomUserInput(false);
      setCustomUserName('');
      setCustomUserEmail('');
      form.setFieldsValue({ selectedUserId: user?.id });
    }
  }, [open, form, user?.id]);

  const getPositionData = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      const isRenderingPDF = !!document.querySelector('.react-pdf__Page__canvas');
      const targetPage = pageNumber;

      if (isRenderingPDF) {
        const canvas = document.querySelector('.react-pdf__Page__canvas');
        if (!canvas) return { container: null, targetPage };
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        return {
          container: null,
          targetPage,
          position: { x, y }
        };
      } else {
        const container = contentRef.current?.querySelector('section');
        if (!container) return { container: null, targetPage };

        const rect = container.getBoundingClientRect();
        const scrollLeft = container.scrollLeft;
        const scrollTop = container.scrollTop;

        const draggedElement = event.target as HTMLElement;
        const elementRect = draggedElement.getBoundingClientRect();
        const elementWidth = elementRect.width;
        const elementHeight = elementRect.height;

        let x = event.clientX - rect.left + scrollLeft;
        let y = event.clientY - rect.top + scrollTop;

        if (x > rect?.width) {
          x = rect?.width - elementWidth / 2;
        }

        if (y > rect?.height) {
          y = rect?.height - elementHeight / 2;
        }

        return {
          container,
          targetPage,
          position: {
            x: x <= 0 ? elementWidth / 2 : x,
            y: y <= 0 ? elementHeight / 2 : y
          }
        };
      }
    },
    [pageNumber]
  );

  const handlePageRenderSuccess = useCallback(async () => {
    const canvas = document.querySelector('.react-pdf__Page__canvas');
    if (canvas && pdfOverlayRef.current) {
      const rect = canvas.getBoundingClientRect();
      pdfOverlayRef.current.style.width = `${rect.width}px`;
      pdfOverlayRef.current.style.height = `${rect.height}px`;
      if (editedData?.url) {
        try {
          const loadingTask = pdfjs.getDocument(editedData.url);
          const pdf = await loadingTask.promise;
          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1 }); //eslint-disable-line
        } catch (err) {
          console.log('Unable to get original PDF size:', err);
        }
      }
    }
  }, [editedData, pageNumber]);

  const handleFieldTagSelect = useCallback((fieldTag: string) => {
    setSelectedFieldTag(fieldTag);
    setOpenConfirmModal(true);
  }, []);

  const handleContentChange = useCallback((content: string) => {
    setHtmlContent(content);
  }, []);
  const handleFieldIndexesChange = useCallback((indexes: { [key: string]: number }) => {
    setFieldIndexes(indexes);
  }, []);

  const handleFieldTagDelete = () => {
    if (!selectedFieldTag) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');

    const elementToDelete = doc.querySelector(`span.field-id.${selectedFieldTag}`);

    if (elementToDelete) {
      elementToDelete.remove();
      const updatedContent = doc.body.innerHTML;
      setHtmlContent(updatedContent);
    }

    setSelectedFieldTag(undefined);
    setOpenConfirmModal(false);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, item: any) => {
    e.dataTransfer.setData(
      'application/x-new-element',
      JSON.stringify({
        content: item.content,
        fieldType: item.id,
        type: item.type,
        userId: item.userId
      })
    );
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    const { targetPage, position } = getPositionData(e);
    if (!position) return;

    const dragData = e.dataTransfer.getData('application/x-new-element');
    if (!dragData) return;

    try {
      const transferData = JSON.parse(dragData);
      const selectedUserData = find(allUsersQuery?.data, (item) => item.id === transferData.userId);
      setElementsByPage((prev) => ({
        ...prev,
        [targetPage]: [
          ...(prev[targetPage] || []),
          {
            id: uuidV4(),
            content: transferData.content,
            xPosition: position.x,
            yPosition: position.y,
            fieldType: transferData.fieldType,
            assignedId: transferData.userId,
            assignedType: transferData.type,
            name: selectedUserData?.firstName,
            email: selectedUserData?.email,
            recipientId: 1,
            routingOrder: 1,
            pageNumber
          }
        ]
      }));
    } catch (error) {
      console.log('Invalid drag data:', error);
    }
  };

  const handleElementDragEnd = (e: React.DragEvent<HTMLDivElement>, elementId: string) => {
    const { position, targetPage } = getPositionData(e);
    if (!position) return;

    setElementsByPage((prev) => ({
      ...prev,
      [targetPage]: prev[targetPage].map((el) =>
        el.id === elementId ? { ...el, xPosition: position.x, yPosition: position.y } : el
      )
    }));
    (e.target as HTMLElement).style.opacity = '1';
  };

  const handleElementClick = (element: ElementData, page: number) => {
    setEditingElement({ element, page });
    form.setFieldsValue({ content: element.content.replace(/<[^>]+>/g, '') });
    setOpenEditModal(true);
  };

  const handleSaveEdit = () => {
    form.validateFields().then((values) => {
      const newContent =
        editingElement.element?.fieldType === 'image'
          ? `<img src="${values.content}" style="max-width: 200px;"/>`
          : `<div>${values.content}</div>`;

      setElementsByPage((prev) => ({
        ...prev,
        [editingElement.page]: prev[editingElement.page].map((el) =>
          el.id === editingElement.element?.id ? { ...el, content: newContent } : el
        )
      }));
      setEditingElement({ element: null, page: 1 });
      setOpenEditModal(false);
    });
  };

  const handleDeleteElement = () => {
    if (!editingElement.element) return;
    setElementsByPage((prev) => ({
      ...prev,
      [editingElement.page]: prev[editingElement.page].filter((el) => el.id !== editingElement.element?.id)
    }));
    setEditingElement({ element: null, page: 1 });
    setOpenEditModal(false);
  };

  const handleCancelEdit = () => {
    setEditingElement({ element: null, page: 1 });
    setOpenEditModal(false);
  };

  const handleClose = () => {
    setElementsByPage({});
    setFieldIndexes({});
    setCustomUsers([]);
    form.resetFields();
    onRefetchData?.();
    onRefetchData?.();
    setShowCustomUserInput(false);
    onClose();
  };

  const handleTogglePreview = () => {
    setPreviewMode((prev) => !prev);
  };

  const renderElements = (page: number) => {
    return elementsByPage[page]?.map((element) => (
      <div
        key={element.id}
        style={{
          position: 'absolute',
          left: `${element.xPosition}px`,
          top: `${element.yPosition}px`,
          transform: 'translate(-50%, -50%)',
          cursor: 'move',
          zIndex: editingElement.element?.id === element.id ? 100 : 'auto',
          transition: 'opacity 0.2s ease',
          userSelect: 'none',
          background: stringToColor(element.assignedId || element.name || '', element.assignedType)
          // background: stringToColor(element.assignedId || element.name || '')
          // ...(!previewMode
          //   ? {
          //       background: element.assignedType === 'customer' ? token.colorPrimaryBg : token.colorOrangeBG,
          //       border: `1px solid ${
          //         element.assignedType === 'customer' ? token.colorPrimaryBorder : token.colorOrangeBGHover
          //       }`,
          //       borderRadius: '4px',
          //       padding: '4px'
          //     }
          //   : {})
        }}
        draggable
        onClick={(e) => {
          e.stopPropagation();
          if (element.fieldType === 'signature') setOpenSignatureModal(true);
          handleElementClick(element, page);
        }}
        onDragStart={(e) => {
          e.dataTransfer.setData('application/x-existing-element', element.id);
          (e.target as HTMLElement).style.opacity = '0.5';
        }}
        onDragEnd={(e) => {
          handleElementDragEnd(e, element.id);
          (e.target as HTMLElement).style.opacity = '1';
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {element.fieldType === 'signature' && !previewMode ? (
          <Flex justify="center" align="center" vertical>
            <SignatureOutlined style={{ fontSize: '24px' }} />
            <div>DocuSign</div>
          </Flex>
        ) : (
          <div dangerouslySetInnerHTML={{ __html: element.content }} />
        )}
      </div>
    ));
  };

  const renderSidebarItems = (items: any[]) =>
    items.map((item) => {
      const color = stringToColor(item.userId || '', item.type);
      return (
        <SidebarItem
          key={item.id}
          draggable
          onDragStart={(e) => handleDragStart(e, item)}
          className="truncate"
          $type={item.type}
          style={{
            background: color,
            border: `2px solid ${color}`
          }}
        >
          <IconBox $type={item.type} style={{ background: '#ffffff' }}>
            {item.icon}
          </IconBox>
          <Text className="truncate">{item.name}</Text>
        </SidebarItem>
      );
    });

  const handleCancelSignature = () => setOpenSignatureModal(false);

  const handleSignature = (dataUrl: string) => {
    if (editingElement.element) {
      const newContent = `<img src="${dataUrl}" style="max-width: 200px;"/>`;
      setElementsByPage((prev) => ({
        ...prev,
        [editingElement.page]: prev[editingElement.page].map((el) =>
          el.id === editingElement.element?.id ? { ...el, content: newContent } : el
        )
      }));
      setOpenSignatureModal(false);
    }
  };

  const handleDeleteSignature = () => {
    if (editingElement.element) {
      handleDeleteElement();
      setOpenSignatureModal(false);
    }
  };

  const getPdfPageInfo = async (url: string, pageNumber: number) => {
    try {
      const loadingTask = pdfjs.getDocument(url);
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      return { width: viewport.width, height: viewport.height };
    } catch {
      return null;
    }
  };

  const createESignUsersMap = () => {
    const esignUsersMap: { [key: string]: ElementData[] } = {};
    Object.keys(elementsByPage).forEach((page: any) => {
      elementsByPage[page].forEach((element) => {
        if (!esignUsersMap[element.assignedId]) {
          esignUsersMap[element.assignedId] = [];
        }
        esignUsersMap[element.assignedId].push(element);
      });
    });
    return esignUsersMap;
  };

  const processPdfForESign = async (esignUsersMap: { [key: string]: ElementData[] }) => {
    // Cache PDF page information for coordinate calculations
    const pdfPageInfoCache: {
      [key: number]: { width: number; height: number; canvasWidth: number; canvasHeight: number };
    } = {};

    for (const page of Object.keys(elementsByPage)) {
      const pageNum = Number(page);
      const pdfInfo = await getPdfPageInfo(editedData?.url, pageNum);
      let canvasWidth = 0,
        canvasHeight = 0;
      const canvas = document.querySelector('.react-pdf__Page__canvas');
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        canvasWidth = rect.width;
        canvasHeight = rect.height;
      }
      pdfPageInfoCache[pageNum] = {
        width: pdfInfo?.width || 612,
        height: pdfInfo?.height || 792,
        canvasWidth,
        canvasHeight
      };
    }
    const esignUsers = Object.keys(esignUsersMap).map((assignedId, index) => {
      const elements = esignUsersMap[assignedId];
      const userData = find(allUsers, (item) => item.id === assignedId) || {};

      const baseUser: any = {
        name: userData.firstName || elements[0]?.name || '',
        email: userData.email || elements[0]?.email || '',
        recipientId: index + 1,
        esignTypes: elements.map((element: any) => {
          let pageInfo;
          pageInfo = pdfPageInfoCache[element.pageNumber] || {
            width: 612,
            height: 792,
            canvasWidth: 612,
            canvasHeight: 792
          };

          let fieldWidthPx = 100;
          let fieldHeightPx = 30;

          if (element.fieldType === 'signature') {
            fieldWidthPx = 120;
            fieldHeightPx = 40;
          } else if (element.fieldType === 'date') {
            fieldWidthPx = 80;
            fieldHeightPx = 25;
          } else {
            fieldWidthPx = 100;
            fieldHeightPx = 25;
          }
          const scaleX = pageInfo.width / pageInfo.canvasWidth;
          const scaleY = pageInfo.height / pageInfo.canvasHeight;

          const xPt = element.xPosition * scaleX;
          const yPt = element.yPosition * scaleY;

          const fieldWidthPt = fieldWidthPx * scaleX;
          const fieldHeightPt = fieldHeightPx * scaleY;

          const baseOffsetXPx = -30;
          const baseOffsetYPx = -5;

          const offsetXPt = baseOffsetXPx * scaleX;
          const offsetYPt = baseOffsetYPx * scaleY;

          const finalXPt = Math.max(0, Math.round(xPt - fieldWidthPt / 2 - offsetXPt));
          const finalYPt = Math.max(0, Math.round(yPt - fieldHeightPt / 2 - offsetYPt));
          return {
            pageNumber: element.pageNumber,
            content: element.content,
            fieldType: element.fieldType,
            xPosition: finalXPt,
            yPosition: finalYPt
          };
        })
      } as any;
      if (useRouting) {
        baseUser.routingOrder = recipientOrders[assignedId] || (index + 1).toString();
      }

      return baseUser;
    });
    return esignUsers;
  };
  const processHtmlForESign = async () => {
    const processedHtml = await processHtmlForDocuSign(htmlContent);

    const parser = new window.DOMParser();
    const doc = parser.parseFromString(processedHtml, 'text/html');
    const fieldTags = Array.from(doc.querySelectorAll('span.field-id'));

    const tabMap: Record<string, string> = {
      signature: 'signHereTabs',
      name: 'fullNameTabs',
      text: 'textTabs',
      email: 'emailTabs',
      date: 'dateSignedTabs'
    };

    const recipientMap = new Map();

    fieldTags.forEach((el) => {
      const classList = Array.from(el.classList);
      const fieldTypeClass = classList.find((cls) => cls !== 'field-id' && cls.endsWith('_id'));
      const recipientClass = classList.find((cls) => cls.startsWith('recipient-'));
      const userClass = classList.find((cls) => cls.startsWith('user-'));

      if (!fieldTypeClass || !recipientClass) return;

      const parts = fieldTypeClass.replace('_id', '').split('_');
      if (parts.length < 2) return;

      const fieldType = parts[0];
      const index = parts[1];
      const tabType = tabMap[fieldType];
      const recipientOrder = recipientClass.replace('recipient-', '');
      const userId = userClass ? userClass.replace('user-', '') : '';

      if (!tabType) return;
      if (!recipientMap.has(recipientOrder)) {
        const userData = find(allUsers, (u) => u.id === userId) || {};
        const recipient: any = {
          name: userData.firstName || userData.name || '',
          email: userData.email || '',
          recipientId: recipientOrder,
          tabs: {
            signHereTabs: [],
            fullNameTabs: [],
            textTabs: [],
            emailTabs: [],
            dateSignedTabs: []
          }
        };
        if (useRouting) {
          recipient.routingOrder = recipientOrders[userId] || '1';
        }

        recipientMap.set(recipientOrder, recipient);
      }

      const recipient = recipientMap.get(recipientOrder);
      recipient.tabs[tabType].push({
        anchorString: `\\${fieldType}${index}\\`,
        anchorXOffset: '0',
        anchorYOffset: '0',
        anchorUnits: 'pixels'
      });
    });

    const signers = Array.from(recipientMap.values()).sort((a, b) => parseInt(a.recipientId) - parseInt(b.recipientId));

    const requestBody = {
      emailSubject: 'Please sign this document',
      status: 'sent',
      documentId: editedData?.documentId,
      documents: [
        {
          documentId: '1',
          name: editedData?.fileName,
          htmlDefinition: { source: processedHtml }
        }
      ],
      recipients: {
        signers
      }
    };

    return requestBody;
  };
  const createPdfFormattedRequestBody = (requestBody: any, esignUsers: any[]) => {
    return {
      contractId: editedData?.contractId || '',
      subject: requestBody.subject || 'Docsign',
      contractDocuments: [
        {
          documentId: editedData?.documentId || '',
          sequence: '1',
          esignUsers
        }
      ]
    };
  };
  const handleESign = async (requestBody: any) => {
    setIsLoading(true);
    try {
      let formattedRequestBody;
      if (editedData?.html) {
        formattedRequestBody = await processHtmlForESign();

        await sendESign({
          pathName: 'contracts/doc-e-signature',
          requestBody: formattedRequestBody
        });
      } else {
        const esignUsersMap = createESignUsersMap();
        const esignUsers = await processPdfForESign(esignUsersMap);
        formattedRequestBody = createPdfFormattedRequestBody(requestBody, esignUsers);

        await sendESign({
          pathName: 'contracts/e-signature',
          requestBody: formattedRequestBody
        });
      }

      handleClose();
    } catch (error) {
      console.log('error: ', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Modal
        width={1250}
        open={open}
        title={generateModalTitle(['File', `Edit ${editedData?.fileName}`])}
        onCancel={handleClose}
        footer={null}
        headerButtons={[
          <Button key="cancel" onClick={handleClose}>
            Cancel
          </Button>,
          <Button key="preview" onClick={handleTogglePreview}>
            {previewMode ? 'Exit Preview' : 'Preview'}
          </Button>,

          <Button
            key="save"
            type="primary"
            onClick={() => {
              handleESign({
                contractId: editedData?.contractId,
                subject: 'Docsign',
                contractDocuments: [
                  { documentId: editedData?.documentId, sequence: '1', esignUsers: elementsByPage?.['1'] }
                ]
              });
            }}
          >
            Send E-sign
          </Button>
        ]}
      >
        {previewMode ? (
          <div style={{ width: '100%', height: '550px' }}>
            <PreviewFile
              $isHtml={!!editedData?.html}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="h-full overflow-y-auto"
              onClick={() => setEditingElement({ element: null, page: 1 })}
            >
              {editedData?.html ? (
                <HtmlFieldCreator
                  htmlContent={htmlContent}
                  onContentChange={handleContentChange}
                  fieldIndexes={fieldIndexes}
                  onFieldIndexesChange={handleFieldIndexesChange}
                  selectedFieldTag={selectedFieldTag}
                  onFieldTagSelect={handleFieldTagSelect}
                />
              ) : (
                <div className="relative h-full overflow-y-auto">
                  <PdfOverlay>{renderElements(pageNumber)}</PdfOverlay>
                  <Document file={editedData?.url} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
                    <Page
                      pageNumber={pageNumber}
                      onRenderSuccess={handlePageRenderSuccess}
                      renderAnnotationLayer={false}
                      renderTextLayer={false}
                    />
                  </Document>
                  <Flex justify="center" align="center" gap={8} style={{ marginTop: 16 }}>
                    <Button onClick={() => setPageNumber((p) => Math.max(p - 1, 1))} disabled={pageNumber <= 1}>
                      Previous
                    </Button>
                    <Text>
                      Page {pageNumber} of {numPages}
                    </Text>
                    <Button
                      onClick={() => setPageNumber((p) => Math.min(p + 1, numPages || 1))}
                      disabled={pageNumber >= (numPages || 1)}
                    >
                      Next
                    </Button>
                  </Flex>
                </div>
              )}
            </PreviewFile>
          </div>
        ) : (
          <Flex className="w-full h-[550px]" gap={16}>
            <div style={{ flexShrink: 0 }}>
              <ResizableBox
                placement="right"
                initialWidth={200}
                toggleExpand={{ isExpanded: expand.left, minWidth: 0, maxWidth: 200 }}
              >
                <Button
                  type="text"
                  icon={expand.left ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                  onClick={() => setExpand((prev) => ({ ...prev, left: false }))}
                  className="absolute right-0 top-0"
                />
                <Sidebar className="h-full overflow-y-auto">
                  <Flex vertical className="w-full" align="left" gap={8}>
                    <Text level={3} className="text-nowrap">
                      Recipients
                    </Text>
                    <div className="w-full">
                      <Form form={form}>
                        {!showCustomUserInput ? (
                          <GenericFormItem
                            field={{
                              cellClass: 'cell',
                              name: 'selectedUserId',
                              type: FieldDataTypes.picklist,
                              hide: true,
                              isEditable: true,
                              isViewable: false,
                              label: 'Assign To',
                              options: allUsersQuery?.data,
                              optionsKeyField: 'id',
                              optionsNameField: 'name',
                              defaultValue: user?.id,
                              span: 24,
                              onChange: () => {
                                setEditingElement((prev) => ({ ...prev }));
                              }
                            }}
                            hideLabel
                          />
                        ) : (
                          <>
                            <Form.Item
                              name="customUserName"
                              label="Name"
                              rules={[{ required: true, message: 'Please enter name' }]}
                            >
                              <Input
                                value={customUserName}
                                onChange={(e) => setCustomUserName(e.target.value)}
                                placeholder="Enter name"
                              />
                            </Form.Item>
                            <Form.Item
                              name="customUserEmail"
                              label="Email"
                              rules={[
                                { required: true, message: 'Please enter email' },
                                { type: 'email', message: 'Email is not valid' }
                              ]}
                            >
                              <Input
                                value={customUserEmail}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                  setCustomUserEmail(e.target.value)
                                }
                                placeholder="Enter email"
                              />
                            </Form.Item>
                            <Button
                              className="mt-1"
                              type="primary"
                              onClick={() => {
                                const newUser = {
                                  id: uuidV4(),
                                  name: customUserName,
                                  firstName: customUserName,
                                  email: customUserEmail
                                };
                                setCustomUsers((prev) => [...prev, newUser]);
                                form.setFieldsValue({ selectedUserId: newUser.id });
                                form.resetFields(['customUserName', 'customUserEmail']);
                                setCustomUserName('');
                                setCustomUserEmail('');
                              }}
                              style={{ marginRight: 8 }}
                            >
                              Save
                            </Button>
                            <Button
                              className="mt-1"
                              onClick={() => {
                                setShowCustomUserInput(false);
                                setCustomUserName('');
                                setCustomUserEmail('');
                                form.setFieldsValue({ selectedUserId: undefined });
                              }}
                            >
                              Cancel
                            </Button>
                            {customUsers.length > 0 && (
                              <div
                                style={{
                                  marginTop: 12,
                                  padding: 10,
                                  border: '1px solid #eee',
                                  borderRadius: 6,
                                  background: '#faf6ff'
                                }}
                              >
                                <div>
                                  <b>Custom Users:</b>
                                </div>

                                {customUsers.map((u) => (
                                  <div key={u.id} style={{ marginTop: 4 }}>
                                    Name: <b>{u.name}</b> | Email: <b>{u.email}</b>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                      </Form>
                      <AddCustomUserButton
                        onClick={() => setShowCustomUserInput(true)}
                        style={{ display: showCustomUserInput ? 'none' : 'block' }}
                      >
                        + Add Custom User
                      </AddCustomUserButton>
                    </div>
                  </Flex>
                  <Divider style={{ borderColor: token.colorBorder }} />{' '}
                  <RecipientManager
                    elementsByPage={elementsByPage}
                    // allUsersData={allUsersQuery?.data || []}
                    allUsersData={[...(allUsersQuery?.data || []), ...customUsers]}
                    onOrderChange={handleOrderChange}
                    recipientOrders={recipientOrders}
                    isHtmlMode={!!editedData?.html}
                    htmlContent={htmlContent}
                    useRouting={useRouting}
                    onRoutingChange={setUseRouting}
                  />
                  <Divider style={{ borderColor: token.colorBorder }} />
                  <CollapseBox
                    title={
                      <span className="flex items-center gap-2">
                        <Text level={3} className="text-nowrap">
                          Standard Fields
                        </Text>
                      </span>
                    }
                    noBorderBox
                  >
                    <SidebarGrid>
                      {renderSidebarItems(
                        fieldItems.map((item) => {
                          const selectedUserId = form.getFieldValue('selectedUserId') || user?.id;
                          const isCustomer = customUsers.some((u) => u.id === selectedUserId);
                          return {
                            ...item,
                            userId: selectedUserId,
                            type: isCustomer ? 'customer' : 'serviceProvider'
                          };
                        })
                      )}
                    </SidebarGrid>
                  </CollapseBox>
                </Sidebar>
              </ResizableBox>
            </div>

            <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
              {!expand.left && (
                <div className="absolute left-4 top-4" style={{ zIndex: 10 }}>
                  <Button
                    type="text"
                    icon={<MenuUnfoldOutlined />}
                    onClick={() => setExpand((prev) => ({ ...prev, left: true }))}
                  />
                </div>
              )}

              <PreviewFile
                $isHtml={!!editedData?.html}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="h-full overflow-y-auto"
                onClick={() => setEditingElement({ element: null, page: 1 })}
              >
                {editedData?.html ? (
                  <HtmlFieldCreator
                    htmlContent={htmlContent}
                    onContentChange={handleContentChange}
                    fieldIndexes={fieldIndexes}
                    onFieldIndexesChange={handleFieldIndexesChange}
                    selectedFieldTag={selectedFieldTag}
                    onFieldTagSelect={handleFieldTagSelect}
                  />
                ) : (
                  <div className="relative h-full overflow-y-auto">
                    <PdfOverlay ref={pdfOverlayRef}>{renderElements(pageNumber)}</PdfOverlay>
                    <Document file={editedData?.url} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
                      <Page
                        pageNumber={pageNumber}
                        onRenderSuccess={handlePageRenderSuccess}
                        renderAnnotationLayer={false}
                        renderTextLayer={false}
                      />
                    </Document>
                    <Flex justify="center" align="center" gap={8} style={{ marginTop: 16 }}>
                      <Button onClick={() => setPageNumber((p) => Math.max(p - 1, 1))} disabled={pageNumber <= 1}>
                        Previous
                      </Button>
                      <Text>
                        Page {pageNumber} of {numPages}
                      </Text>
                      <Button
                        onClick={() => setPageNumber((p) => Math.min(p + 1, numPages || 1))}
                        disabled={pageNumber >= (numPages || 1)}
                      >
                        Next
                      </Button>
                    </Flex>
                  </div>
                )}
              </PreviewFile>
            </div>
          </Flex>
        )}
        {isLoading && <Loading />}
      </Modal>
      <Modal
        title="Edit Content"
        open={openEditModal && !!editingElement.element && editingElement.element.fieldType !== 'signature'}
        onCancel={handleCancelEdit}
        width={400}
        footer={[
          <Button key="delete" danger onClick={handleDeleteElement}>
            Delete
          </Button>,
          <Button key="cancel" onClick={handleCancelEdit}>
            Cancel
          </Button>,
          <Button key="save" type="primary" onClick={handleSaveEdit}>
            Save
          </Button>
        ]}
      >
        <Form form={form} layout="vertical">
          <GenericFormItem
            field={{
              cellClass: 'name-cell',
              name: 'content',
              type: FieldDataTypes.input,
              hide: false,
              isEditable: true,
              rules: [{ required: true }],
              isViewable: true,
              labelRenderer: <span style={{ fontSize: '14px' }}>Content</span>,
              pinned: 'left',
              span: 24
            }}
            input={{ style: { fontSize: '16px' } }}
          />
        </Form>
      </Modal>
      {openSignatureModal && (
        <DocumentSignatureModal
          open={openSignatureModal}
          onSign={handleSignature}
          onCancel={handleCancelSignature}
          onDelete={handleDeleteSignature}
        />
      )}
      <ModalConfirm
        type="Delete"
        entity="Field Tag"
        open={openConfirmModal}
        name={selectedFieldTag}
        onCancel={() => {
          setOpenConfirmModal(false);
          setSelectedFieldTag(undefined);
        }}
        onConfirm={handleFieldTagDelete}
      />
    </>
  );
};

export default PreviewFileModal;
