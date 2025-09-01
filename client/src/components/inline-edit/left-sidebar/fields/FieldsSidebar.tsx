import React, { useState, useMemo } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Radio, Button, Select, Spin, Tree, Tooltip } from 'antd';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { useGetMetabenchObjByNameQuery } from '@/redux/actions';

const Sidebar = styled.div`
  background: ${(props) => props.theme.antd.colorWhite};
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  padding: 8px;
  height: 100%;
`;

const StyledInfoIcon = styled(InfoCircleOutlined)`
  color: ${(props) => props.theme.antd.colorPrimary || '#1677ff'};
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${(props) => props.theme.antd.colorPrimaryHover || '#1890ff'};
    transform: scale(1.1);
  }
`;

const StyledTreeWrapper = styled.div`
  .ant-tree {
    background: #f8fafc;
    border-radius: 8px;
    padding: 12px 8px;
    font-size: 15px;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }
  .ant-tree .ant-tree-treenode {
    margin-bottom: 4px;
    transition: background 0.2s;
  }
  .ant-tree .ant-tree-node-content-wrapper {
    border-radius: 6px;
    padding: 2px 8px;
    transition: background 0.2s;
  }
  .ant-tree .ant-tree-node-content-wrapper:hover {
    background: #e0e7ef;
  }
  .ant-tree .ant-tree-switcher {
    color: #64748b;
    font-size: 16px;
  }
  .ant-tree .ant-tree-title {
    color: #22223b;
    font-weight: 500;
    letter-spacing: 0.01em;
  }
  .ant-tree .ant-tree-leaf .ant-tree-title {
    color: #475569;
    font-weight: 400;
  }
`;

interface FieldsProps {
  onAddField?: (field: { name: string; label: string; value: string; type: string }) => void; //eslint-disable-line
  setLeftSidebar?: React.Dispatch<
    React.SetStateAction<{ open: boolean; type?: 'compare' | 'clause' | 'contract' | 'fields' }>
  >;
}

const schemaToTreeData = (properties: any, definitions: any, parentKey = ''): any[] => {
  if (!properties) return [];
  return Object.entries(properties).map(([key, value]: [string, any]) => {
    const nodeKey = parentKey ? `${parentKey}.${key}` : key;
    if (value.type === 'object' && value.properties) {
      return {
        title: key,
        key: nodeKey,
        children: Object.keys(value.properties).map((childKey) => ({
          title: childKey,
          key: nodeKey + '.' + childKey,
          isLeaf: true
        }))
      };
    }
    if (value.type === 'array' && value.items && value.items.type === 'object' && value.items.properties) {
      return {
        title: key,
        key: nodeKey,
        children: Object.keys(value.items.properties).map((childKey) => ({
          title: childKey,
          key: nodeKey + '.' + childKey,
          isLeaf: true
        }))
      };
    }
    if ((value.type === 'object' || value.type === 'array') && value.items && value.items.$ref) {
      const refKey = value.items.$ref.replace('#/definitions/', '');
      const def = definitions?.[refKey];
      if (def && def.properties) {
        return {
          title: key,
          key: nodeKey,
          children: Object.keys(def.properties).map((childKey) => ({
            title: childKey,
            key: nodeKey + '.' + childKey,
            isLeaf: true
          }))
        };
      }
    }
    if (value.$ref) {
      const refKey = value.$ref.replace('#/definitions/', '');
      const def = definitions?.[refKey];
      if (def && def.properties) {
        return {
          title: key,
          key: nodeKey,
          children: Object.keys(def.properties).map((childKey) => ({
            title: childKey,
            key: nodeKey + '.' + childKey,
            isLeaf: true
          }))
        };
      }
    }
    return {
      title: key,
      key: nodeKey,
      isLeaf: true
    };
  });
};

const FieldsSidebar: React.FC<FieldsProps> = ({ onAddField, setLeftSidebar }) => {
  const [selectedType, setSelectedType] = useState('Contract');
  const [selectedFieldType, setSelectedFieldType] = useState<string | undefined>(undefined);

  const getMetabenchObject = useGetMetabenchObjByNameQuery(
    { pathName: `entity-schema`, name: selectedType },
    { skip: !selectedType }
  );

  let fieldTypes: { label: string; value: string }[] = [];
  if (getMetabenchObject.data && Array.isArray(getMetabenchObject.data)) {
    fieldTypes = getMetabenchObject.data.map((fieldObj: any) => ({
      label: fieldObj.name ? `${fieldObj.name} (${fieldObj.type})` : fieldObj.type,
      value: fieldObj.id
    }));
  }

  const selectedSchema = useMemo(() => {
    if (!getMetabenchObject.data || !Array.isArray(getMetabenchObject.data)) return null;
    if (!selectedFieldType) return null;
    const selectedItem = getMetabenchObject.data.find((item: any) => item.id === selectedFieldType);
    let schemaObj = selectedItem?.schema;
    if (typeof schemaObj === 'string') {
      try {
        const parsed = JSON.parse(schemaObj);
        schemaObj = Array.isArray(parsed) ? parsed[0] : parsed;
        if (schemaObj && schemaObj.schema) {
          schemaObj = schemaObj.schema;
        }
      } catch (e) {
        schemaObj = null;
      }
    }
    let definitions = schemaObj?.definitions;
    return { properties: schemaObj?.properties, definitions };
  }, [getMetabenchObject.data, selectedFieldType]);

  const treeData = useMemo(() => {
    if (!selectedSchema) return [];
    return schemaToTreeData(selectedSchema.properties, selectedSchema.definitions);
  }, [selectedSchema]);

  return (
    <Sidebar className="h-full overflow-y-auto">
      <div className="flex justify-end mb-2">
        <Button shape="circle" size="small" onClick={() => setLeftSidebar?.({ open: false })}>
          X
        </Button>
      </div>
      <Text level={3} className="text-nowrap mr-2">
        Insert Fields
      </Text>
      <Tooltip
        title="Click a field to insert it into the document at the current cursor position."
        placement="top"
        mouseEnterDelay={0.3}
      >
        <StyledInfoIcon />
      </Tooltip>
      <div style={{ padding: 16, maxHeight: '100%', overflow: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Radio.Group
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setSelectedFieldType(undefined);
            }}
            style={{ display: 'flex', flexDirection: 'row', gap: 16 }}
          >
            <Radio value="Contract">Contract</Radio>
            <Radio value="Quote">Quote</Radio>
          </Radio.Group>
        </div>
        <div style={{ marginBottom: 24 }}>
          {getMetabenchObject.isLoading ? (
            <Spin />
          ) : fieldTypes.length > 0 ? (
            <Select
              placeholder="Select field type"
              value={selectedFieldType}
              onChange={setSelectedFieldType}
              style={{ width: '100%' }}
              options={fieldTypes}
            />
          ) : (
            <div style={{ color: '#888' }}>No field types found.</div>
          )}
        </div>
        {selectedSchema && (
          <StyledTreeWrapper style={{ maxHeight: '100%', overflow: 'auto', marginBottom: 24 }}>
            {treeData.length > 0 ? (
              <Tree
                treeData={treeData}
                onSelect={(selectedKeys, info) => {
                  if (onAddField && info.node.isLeaf) {
                    onAddField({
                      name: info.node.title,
                      label: info.node.title,
                      value: info.node.key,
                      type: info.node.type || ''
                    });
                  }
                }}
              />
            ) : (
              <div style={{ color: '#888' }}>No fields in schema.</div>
            )}
          </StyledTreeWrapper>
        )}
      </div>
    </Sidebar>
  );
};

export default FieldsSidebar;
