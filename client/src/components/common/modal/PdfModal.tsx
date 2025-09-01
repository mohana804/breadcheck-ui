'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { CompressOutlined, ExpandOutlined, MenuFoldOutlined, EditOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, Flex, Table, Input } from 'antd';
import { uniqueId } from 'lodash';

import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import PdfViewer from '@/components/pdf/PdfViewer';
import { ParsedPdfObjectType, ParsedPdfType } from '@/types/qPilot';
import 'react-json-view-lite/dist/index.css';

interface TableData {
  key: string;
  sectionTitle: string;
  sectionContent: string;
}

type Props = {
  open: boolean;
  fileName?: string;
  pdfUrl: string;
  parsedPdf: ParsedPdfType | ParsedPdfObjectType;
  type?: 'file' | 'text' | 'suggestion' | 'table' | 'object' | 'checkbox';
  onClose: () => any;
};

const PdfModal: React.FC<Props> = ({ open, fileName, pdfUrl, parsedPdf, type, onClose }) => {
  const [fullscreen, setFullscreen] = useState(false);
  const [highlightedTexts, setHighlightedTexts] = useState<string[]>([]);
  const [lookUpValue, setLookupValue] = useState('');
  const [dataTable, setDataTable] = useState<TableData[]>([]);
  const [editMode, setEditMode] = useState(false);

  const parseFields = useCallback((fields: Record<string, any>) => {
    const parsedFields: string[] = [];
    for (const field in fields) {
      const fieldData = fields[field];
      if (typeof fieldData === 'string') {
        if (fieldData && fieldData.length > 2) {
          parsedFields.push(fieldData);
        }
      } else if (typeof fieldData === 'object') {
        parsedFields.push(...parseFields(fieldData));
      }
    }
    return parsedFields;
  }, []);

  useEffect(() => {
    if (type === 'table' && parsedPdf && (parsedPdf as ParsedPdfType).fields) {
      const texts: string[] = parseFields((parsedPdf as ParsedPdfType).fields);
      if (texts.length > 0) setHighlightedTexts(texts);
    }
  }, [type, parsedPdf, parseFields]);

  useEffect(() => {
    if (lookUpValue) {
      setTimeout(() => {
        setLookupValue('');
      }, 1000);
    }
  }, [lookUpValue]);

  useEffect(() => {
    const tableRows: TableData[] = [];

    const traverse = (obj: any, path: string[] = []) => {
      if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') {
        const fieldName = path[path.length - 1] || 'Unnamed Field';
        tableRows.push({
          key: uniqueId(),
          sectionTitle: fieldName,
          sectionContent: obj.toString()
        });
      } else if (Array.isArray(obj)) {
        obj.forEach((item, index) => {
          traverse(item, [...path, `Item ${index + 1}`]);
        });
      } else if (typeof obj === 'object' && obj !== null) {
        Object.entries(obj).forEach(([key, val]) => {
          traverse(val, [...path, key]);
        });
      }
    };

    traverse(parsedPdf);
    setDataTable(tableRows);
  }, [parsedPdf]);

  const handleCopyHighLightText = (text: string) => {
    navigator.clipboard.writeText(text);
    setLookupValue(text);
  };

  const handleEdit = (value: string, key: string, dataIndex: 'sectionTitle' | 'sectionContent') => {
    if (!editMode) return;
    const updatedTable = dataTable.map((item) => {
      if (item.key === key) {
        return { ...item, [dataIndex]: value };
      }
      return item;
    });
    setDataTable(updatedTable);
  };

  const columns = [
    {
      title: 'Field Name',
      dataIndex: 'sectionTitle',
      key: 'sectionTitle',
      width: '30%',
      render: (text: string, record: TableData) => (
        <Input
          disabled={!editMode}
          value={text}
          onChange={(e) => handleEdit(e.target.value, record.key, 'sectionTitle')}
        />
      )
    },
    {
      title: 'Content',
      dataIndex: 'sectionContent',
      key: 'sectionContent',
      render: (text: string, record: TableData) => (
        <Input.TextArea
          autoSize
          disabled={!editMode}
          value={text}
          onChange={(e) => handleEdit(e.target.value, record.key, 'sectionContent')}
        />
      )
    }
  ];

  const handleSave = () => {
    console.log('Saved Data:', dataTable);
    setEditMode(false);
  };

  return (
    <Modal maskClosable={false} width={1400} open={open} footer={null} onCancel={onClose} title={fileName}>
      <Flex className="gap-5" style={{ height: 'calc(100vh - 160px)' }}>
        <div className={fullscreen ? 'hidden' : 'w-full max-w-[50%]'}>
          <PdfViewer pdfUrl={pdfUrl} highlightTexts={highlightedTexts} onCopyHighLightText={handleCopyHighLightText} />
        </div>
        <div className={`${fullscreen ? 'w-full' : 'flex-1'} transition-all h-full overflow-auto`}>
          <Flex justify="space-between" className="mb-3">
            <Title level={4}>Extracted JSON Content</Title>
            <Flex gap={8} align="center">
              <Button icon={<EditOutlined />} onClick={() => setEditMode(true)}>
                Edit
              </Button>
              {editMode && (
                <Button icon={<SaveOutlined />} type="primary" onClick={handleSave}>
                  Save
                </Button>
              )}
              <Button
                icon={fullscreen ? <CompressOutlined /> : <ExpandOutlined />}
                type="text"
                onClick={() => setFullscreen(!fullscreen)}
              />
              {!fullscreen && <Button icon={<MenuFoldOutlined />} type="text" onClick={() => setFullscreen(true)} />}
            </Flex>
          </Flex>
          <Table columns={columns} dataSource={dataTable} pagination={false} scroll={{ y: 'calc(100vh - 280px)' }} />
        </div>
      </Flex>
    </Modal>
  );
};

export default PdfModal;
