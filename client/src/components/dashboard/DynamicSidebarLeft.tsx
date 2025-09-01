'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CloseOutlined, FilterOutlined, SortAscendingOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useDraggable } from '@dnd-kit/core';
import { nanoid } from '@reduxjs/toolkit';
import {
  Form as AntForm,
  Col,
  Collapse,
  ConfigProvider,
  Flex,
  Image,
  Row,
  theme,
  UploadProps,
  Button as AntButton
} from 'antd';
import { RcFile } from 'antd/es/upload';
import { GetProp } from 'antd/lib';
import { UploadChangeParam } from 'antd/lib/upload';
import { uniqueId, debounce } from 'lodash';
import styled from 'styled-components';

import {
  getDynamicFieldMetadata,
  getDynamicWizardMetadata,
  getWizardFieldPropertiesMetadata,
  getWizardStepTitleMetadata,
  getFieldOptionsMetadata
} from '@/components/common/metadata/dynamic/wizard';
import { FieldDataTypes } from '@/constants/app';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { mapEntityIcon } from '@/helpers/common/icon';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useDynamic from '@/hooks/useDynamic';
import useFilterClm from '@/hooks/useFilterClm';
import { setIsShowElements } from '@/redux/silces/dynamic/dynamicSlice';
import { dropdownSidebarConfig } from '@/theme/navigation';
import { clm_types } from '@/types/api';
import {
  createWizardField,
  updateFieldLabel,
  updateFieldName,
  updateFieldRequired,
  updateFieldSpan,
  updateFieldType,
  updateStepTitle,
  updateWizardSteps
} from '@/utils/dynamicWizardUtils';

import DynamicForm from '../common/form/DynamicForm';
import Form from '../common/form/Form';
import {
  getDynamicButtonContentMetadata,
  getDynamicContentMetadata,
  getDynamicContractContentMetadata,
  getDynamicCustomSectionMetadata,
  getDynamicCustomSectionTabMetadata,
  getDynamicDropdownMetadata,
  getDynamicImageMetadata,
  getDynamicLinkContentMetadata,
  getDynamicListMetadata,
  getDynamicTagContentMetadata,
  getDynamicVideoMetadata
} from '../common/metadata/dynamic/content';
import { getDynamicStyleMetadata } from '../common/metadata/dynamic/style';
import { getTableMetadata } from '../common/metadata/dynamic/table';
import IconDropdown from '../custom/IconDropdown';
import { SearchBox } from '../custom/Input';
import Segmented from '../custom/Segmented';
import { Text } from '../custom/Typography';

const StyledSidebar = styled(Flex)`
  &.overlay {
    background: ${(props) => props.theme.antd.colorPrimaryBGHover};
    color: ${(props) => props.theme.antd.colorPrimary};
  }
`;

const Wrapper = styled(Flex)`
  height: 100%;
  padding: 24px 8px;
  background: ${(props) => props.theme.antd.colorSidebar};
  width: 250px;
`;

const ItemsWrapper = styled(Flex)`
  flex: 1;

  .ant-radio-group {
    width: unset !important;
  }
`;

const StyledCollapse = styled(Collapse)`
  background: transparent;
  .ant-collapse-header {
    border-bottom: 1px solid ${(props) => props.theme.antd.colorBorder};
  }
  .ant-collapse-content {
    background: transparent;
  }

  .ant-form-item-horizontal .ant-form-item-control {
    text-align: end;
  }
`;

const collapses = ['text', 'media', 'design', 'form', 'custom'];

const textCollapse = [
  { key: 'heading', label: 'Heading', text: 'Heading', fontSize: 16 },
  { key: 'textEditor', label: 'Text Editor', text: 'Text editor', fontSize: 16 },
  {
    key: 'list',
    label: 'List',
    items: [{ text: 'Item 1' }, { text: 'Item 2' }, { text: 'Item 3' }],
    fontSize: 16,
    color: '#000'
  },
  { key: 'table', label: 'Table' }
];

const mediaCollapse = [
  { key: 'icon', label: 'Icon', fontSize: 16 },
  { key: 'image', label: 'Image' },
  { key: 'video', label: 'Video' }
];

const designCollapse = [
  { key: 'button', label: 'Button', text: 'Button', fontSize: 16 },
  { key: 'designSpacer', label: 'Spacer' },
  { key: 'columns', label: 'Columns' }
];

const formCollapse = [
  {
    key: 'dropdown',
    label: 'Dropdown',
    options: [
      { key: 'item1', value: 'Item 1' },
      { key: 'item2', value: 'Item 2' },
      { key: 'item3', value: 'Item 3' }
    ],
    color: '#000'
  },
  { key: 'textInput', label: 'Text Input' },
  {
    key: 'urlField',
    label: 'URL Field',
    text: 'https://www.google.com',
    href: 'https://www.google.com',
    target: '_blank',
    fontSize: 16
  },
  { key: 'dateInputField', label: 'Date Input Field' },
  { key: 'checkbox', label: 'Checkbox', text: 'Checkbox', fontSize: 16 },
  { key: 'tag', label: 'Tag', text: 'Tag', fontSize: 16 },
  { key: 'formClause', label: 'Clause' },
  {
    key: 'contract',
    label: 'Contract',
    sections: ['contract', 'termConditions', 'lineItems', 'notes']
  },
  {
    key: 'wizard',
    label: 'Form Wizard',
    title: 'Form Wizard',
    description: 'Multi-step form wizard',
    showStepIndicator: true,
    steps: []
  }
];

const customCollapse = [
  {
    key: 'customSection',
    label: 'Custom Section',
    id: 'flight-list-section-1',
    title: 'Test data',
    alignment: 'text-left',
    subTitle: {
      text: 'Ranked based on price and convenience',
      additionalText: 'Prices include required taxes + fees for 1 adult. Optional charges and bag fees may apply.',
      showInfoIcon: true,
      subTitleClassName: 'text-gray-500 text-sm',
      additionalTextClassName: 'text-gray-500 text-sm'
    },
    header: {
      leftHeaderItems: [
        {
          type: 'switch',
          text: 'Apr 8',
          checkedText: 'Any dates',
          unCheckedText: 'Any dates',
          defaultChecked: false,
          textClassName: 'text-blue-600 font-medium'
        }
      ],
      rightHeaderItems: [
        {
          type: 'button',
          text: 'Filter',
          icon: <FilterOutlined />,
          className: 'text-blue-600'
        },
        {
          type: 'button',
          text: 'Sort',
          icon: <SortAscendingOutlined />,
          className: 'text-blue-600'
        }
      ]
    },
    tabs: [
      { key: 'best', label: 'Best', isHighlighted: true, showInfoIcon: true },
      { key: 'cheapest', label: 'Cheapest', showInfoIcon: true }
    ],
    tabInfo: 'Tab info',
    items: [
      { name: 'John Doe', age: '30', city: 'New York' },
      { name: 'Jane Smith', age: '25', city: 'Los Angeles' }
    ],
    columns: [
      { key: 'name', flex: 2, type: 'text' },
      { key: 'age', flex: 1, type: 'text' },
      { key: 'city', flex: 1, type: 'text' }
    ]
  }
];

export const SidebarField = React.memo((props: any) => {
  const { token }: any = theme.useToken();
  const { field, overlay, hasContract } = props;
  const { label } = field;

  let className =
    'sidebar-field select-none text-xs ' +
    (field.key === 'contract' && hasContract ? 'cursor-no-drop opacity-50' : 'cursor-move');
  if (overlay) {
    className += ' overlay p-[12px] -rotate-[5deg] rounded-lg w-[100px]';
  }

  return (
    <StyledSidebar vertical align="center" className={className}>
      {mapEntityIcon({ entity: field.key, size: 24, color: overlay ? token.colorPrimary : token.colorTextDescription })}
      <Text level={1}>{label}</Text>
    </StyledSidebar>
  );
});

SidebarField.displayName = 'SidebarField';

const DraggableSidebarField = React.memo((props: any) => {
  const { field, token, ...rest } = props;

  const id = useRef(nanoid());

  const hasContract: any = useAppSelector((state) => state.dynamic.hasContract);

  const { attributes, listeners, setNodeRef } = useDraggable({
    id: id.current,
    data: {
      field,
      fromSidebar: true
    },
    disabled: field.key === 'contract' && hasContract
  });

  return (
    <Col span={12} ref={setNodeRef} className="sidebar-field sidebar-field-drag-handle" {...attributes} {...listeners}>
      <Flex vertical align="center">
        <SidebarField field={field} token={token} hasContract={hasContract} {...rest} />
      </Flex>
    </Col>
  );
});

DraggableSidebarField.displayName = 'DraggableSidebarField';

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const getBase64 = (file: FileType): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const DynamicSidebarLeft = React.memo((props: any) => {
  const [form] = AntForm.useForm();
  const { fieldsRegKey } = props;

  const { token }: any = theme.useToken();
  const dispatch = useAppDispatch();

  const { isEditing, editedData, setEditedData, updateData, handleCancelEditing } = useDynamic();

  const [currentTab, setCurrentTab] = useState('Content');
  const [selectedIcon, setSelectedIcon] = useState(editedData?.icon || null);
  const [isEditingWizardSteps, setIsEditingWizardSteps] = useState(false);
  const [stepFormData, setStepFormData] = useState<Record<number, any>>({});

  const [selectedFile, setSelectedFile] = useState(editedData?.file || null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);

  const { data: filteredData } = useFilterClm({ type: clm_types.contracts });

  const handleChange = useCallback(async (info: UploadChangeParam) => {
    if (info.file.status === 'done') {
      console.log('Done');
    } else if (info.file.status === 'error') {
      dispatchResponseMessage({
        response: '',
        entity: '',
        messageType: 'error',
        name: '',
        errorMessage: <>{`${info.file?.response?.data ?? 'File upload failed!'}`}</>
      });
    } else if (info.file.status === 'uploading') {
      try {
        setSelectedFile(info.file.originFileObj);
        const base64 = await getBase64(info.file.originFileObj as RcFile);
        const mimeType: any = info.file.type;

        if (mimeType)
          if (mimeType.startsWith('image/')) {
            setPreviewImage(base64);
            setPreviewVideo(null);
          } else if (mimeType.startsWith('video/')) {
            setPreviewVideo(base64);
            setPreviewImage(null);
          }
      } catch (error) {
        dispatchResponseMessage({
          response: '',
          entity: '',
          messageType: 'error',
          name: '',
          errorMessage: <>Failed to preview file.</>
        });
      }
    }
  }, []);

  const uploadprops = {
    accept: editedData?.key === 'image' ? 'image/*' : 'video/*',
    name: 'file',
    onChange: handleChange,
    showUploadList: false,
    multiple: false
  };

  const fields = useMemo(() => {
    if (!editedData) return [];
    switch (editedData.key) {
      case 'button':
        return getDynamicButtonContentMetadata();
      case 'table':
        return getTableMetadata();
      case 'image':
        return getDynamicImageMetadata({ importProps: uploadprops });
      case 'video':
        return getDynamicVideoMetadata({ importProps: uploadprops });
      case 'urlField':
        return getDynamicLinkContentMetadata();
      case 'tag':
      case 'checkbox':
        return getDynamicTagContentMetadata();
      case 'contract':
        return getDynamicContractContentMetadata({ contractList: filteredData?.data || [] });
      case 'customSection':
        return getDynamicCustomSectionMetadata();
      case 'wizard':
        return getDynamicWizardMetadata();
      case 'textInput':
      case 'dateInputField':
        return getDynamicFieldMetadata();
      default:
        return getDynamicContentMetadata(editedData);
    }
    // eslint-disable-next-line
  }, [editedData, filteredData]);

  const convertFileToBase64 = async (file: RcFile | null) => {
    if (!file) return null;

    try {
      const base64 = await getBase64(file);
      return base64;
    } catch (error) {
      console.error('Error converting file to base64', error);
      return null;
    }
  };

  useEffect(() => {
    setCurrentTab('Content');
  }, [isEditing]);

  useEffect(() => {
    if (editedData?.key === 'wizard') {
      try {
        const formValues = {
          ...editedData,
          text: editedData?.text || editedData?.label,
          title: editedData?.title || 'Form Wizard',
          description: editedData?.description || 'Multi-step form',
          showStepIndicator: editedData?.showStepIndicator !== false
        };
        form.setFieldsValue(formValues);
      } catch (err) {
        console.error('Error setting form values:', err);
      }
    }
    // eslint-disable-next-line
  }, [editedData?.key, form]);

  useEffect(() => {
    if (editedData) {
      const fieldValues = {
        ...editedData,
        text: editedData?.text || editedData?.label,
        level: editedData?.level || '4'
      };
      form.setFieldsValue(fieldValues);
      setSelectedIcon(editedData?.icon || null);

      const handleFileConversion = async () => {
        if (editedData.key === 'image' || editedData.key === 'video') {
          const base64 = await convertFileToBase64(editedData?.file as RcFile);

          if (editedData.key === 'image') {
            setPreviewImage(base64);
            setPreviewVideo(null);
          } else if (editedData.key === 'video') {
            setPreviewVideo(base64);
            setPreviewImage(null);
          }
        }
      };

      handleFileConversion();
    }
  }, [editedData, currentTab, form]);

  useEffect(() => {
    if (selectedIcon) {
      updateData((draft: any) => {
        const row = draft.rows.find((r: any) => r.id === editedData.rowId);

        if (row) {
          const canvas = row.canvases.find((c: any) => c.id === editedData.canvasId);

          if (canvas) {
            canvas.fields = canvas.fields.map((field: any) => {
              if (field.id === editedData.id) {
                field.icon = selectedIcon;
              }
              return field;
            });
          }
        }
      });
      setEditedData((prev: any) => ({ ...prev, icon: selectedIcon }));
    } else if (selectedFile) {
      updateData((draft: any) => {
        const row = draft.rows.find((r: any) => r.id === editedData.rowId);

        if (row) {
          const canvas = row.canvases.find((c: any) => c.id === editedData.canvasId);

          if (canvas) {
            canvas.fields = canvas.fields.map((field: any) => {
              if (field.id === editedData.id) {
                field.file = selectedFile;
              }
              return field;
            });
          }
        }
      });
      setEditedData((prev: any) => ({ ...prev, file: selectedFile }));
    }
    // eslint-disable-next-line
  }, [selectedIcon, selectedFile]);

  const onSearchInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event?.target?.value;
    console.log(value);
  };

  const getCollapseItems = (collapse: string) => {
    switch (collapse) {
      case 'text':
        return textCollapse;
      case 'media':
        return mediaCollapse;
      case 'design':
        return designCollapse;
      case 'form':
        return formCollapse;
      case 'custom':
        return customCollapse;
    }
  };

  const handleChangeTab = (val: string) => {
    setCurrentTab(val);
  };

  const handleValuesChange = (allValues: any) => {
    if (!allValues) return;

    const updateField = (field: any, key: string, newValues: any[]) => {
      const currentValues = field[key] || [];
      const updatedValues = currentValues.map((item: any, index: number) =>
        index < newValues.length ? { ...item, ...newValues[index] } : item
      );

      const additionalValues = newValues.slice(currentValues.length).map((item: any, index: number) => ({
        key: uniqueId(item + index),
        ...item
      }));

      return { ...field, [key]: [...updatedValues, ...additionalValues] };
    };

    updateData((draft: any) => {
      const row = draft.rows.find((r: any) => r.id === editedData.rowId);
      if (row) {
        const canvas = row.canvases.find((c: any) => c.id === editedData.canvasId);
        if (canvas) {
          canvas.fields = canvas.fields.map((field: any) => {
            if (field.id === editedData.id) {
              if (allValues.items) return updateField(field, 'items', allValues.items);
              if (allValues.options) return updateField(field, 'options', allValues.options);
              if (allValues.tabs) return updateField(field, 'tabs', allValues.tabs);
              if (allValues.steps) return updateField(field, 'steps', allValues.steps);
              if (allValues.color) return { ...field, ...allValues, color: allValues.color?.toHexString() };
              if (allValues.file) return { ...field, ...allValues, file: allValues.file?.file?.originFileObj };
              if (allValues.background)
                return { ...field, ...allValues, background: allValues.background?.toHexString() };
              if (allValues.rules) {
                const rules = allValues.rules ? [{ required: true, message: `Please enter ${allValues.text}` }] : [];
                return { ...field, ...allValues, rules };
              }
              return { ...field, ...allValues };
            }
            return field;
          });
        }
      }
    });

    setEditedData((prev: any) => {
      if (allValues.items) return updateField(prev, 'items', allValues.items);
      if (allValues.options) return updateField(prev, 'options', allValues.options);
      if (allValues.tabs) return updateField(prev, 'tabs', allValues.tabs);
      if (allValues.steps) return updateField(prev, 'steps', allValues.steps);
      if (allValues.rules) {
        const rules = allValues.rules ? [{ required: true, message: `Please enter ${allValues.text}` }] : [];
        return { ...prev, ...allValues, rules };
      }
      return { ...prev, ...allValues };
    });
  };

  const handleCloseSidebar = () => {
    dispatch(setIsShowElements(false));
  };

  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const handleAddStep = () => {
    const newStep = {
      id: `step_${Date.now()}`,
      title: `Step ${editedData?.steps?.length + 1 || 1}`,
      fields: []
    };

    const updatedSteps = editedData?.steps ? [...editedData.steps, newStep] : [newStep];
    updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);

    setTimeout(() => {
      const newIndex = editedData?.steps?.length || 0;
      setActiveStepIndex(newIndex);
    }, 100);
  };

  const handleStepChange = (index: number) => {
    // Save current form values before switching steps
    const currentValues = form.getFieldsValue();
    setStepFormData((prev) => ({
      ...prev,
      [activeStepIndex]: currentValues
    }));

    setActiveStepIndex(index);

    // Restore form values for the new step
    const savedValues = stepFormData[index] || {};
    form.setFieldsValue(savedValues);
  };

  const handleAddFieldToStep = (stepIndex: number) => {
    if (!editedData?.steps || stepIndex < 0 || stepIndex >= editedData.steps.length) {
      console.error('Invalid step index or steps array');
      return;
    }

    const newField = createWizardField(FieldDataTypes.input);
    const updatedSteps = editedData.steps.map((step: any, idx: number) => {
      if (idx === stepIndex) {
        return {
          ...step,
          fields: [...(step.fields || []), newField]
        };
      }
      return step;
    });

    updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
  };

  const handleDeleteStep = (stepIndex: number) => {
    if (!editedData?.steps || stepIndex < 0 || stepIndex >= editedData.steps.length) {
      console.error('Invalid step index or steps array');
      return;
    }

    const updatedSteps = editedData.steps.filter((_: any, idx: number) => idx !== stepIndex);
    updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);

    if (activeStepIndex >= updatedSteps.length) {
      setActiveStepIndex(Math.max(0, updatedSteps.length - 1));
    }
  };

  const handleRemoveFieldFromStep = (stepIndex: number, fieldIndex: number) => {
    if (
      !editedData?.steps ||
      stepIndex < 0 ||
      stepIndex >= editedData.steps.length ||
      !editedData.steps[stepIndex].fields ||
      fieldIndex < 0 ||
      fieldIndex >= editedData.steps[stepIndex].fields.length
    ) {
      console.error('Invalid step or field index');
      return;
    }

    const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
      if (sIdx === stepIndex) {
        return {
          ...step,
          fields: step.fields.filter((_: any, fIdx: number) => fIdx !== fieldIndex)
        };
      }
      return step;
    });

    updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
  };

  useEffect(() => {
    if (editedData?.key === 'wizard' && editedData?.steps?.length > 0 && activeStepIndex >= 0) {
      if (!stepFormData[activeStepIndex]) {
        const initialValues: any = {
          stepTitle: editedData.steps[activeStepIndex]?.title || '',
          stepDescription: editedData.steps[activeStepIndex]?.description || ''
        };

        if (editedData.steps[activeStepIndex]?.fields?.length > 0) {
          editedData.steps[activeStepIndex].fields.forEach((field: any, idx: number) => {
            initialValues[`fieldLabel_${idx}`] = field.label || '';
            initialValues[`fieldName_${idx}`] = field.name || '';
            initialValues[`fieldType_${idx}`] = field.type || '';
            initialValues[`fieldRequired_${idx}`] = field.rules?.some((rule: any) => rule.required === true) || false;
            initialValues[`fieldSpan_${idx}`] = field.span || 24;
          });
        }

        setStepFormData((prev) => ({
          ...prev,
          [activeStepIndex]: initialValues
        }));
        form.setFieldsValue(initialValues);
      } else {
        form.setFieldsValue(stepFormData[activeStepIndex]);
      }
    }
  }, [form, editedData?.key, editedData?.steps, activeStepIndex, stepFormData]);

  const debouncedUpdateFormData = useCallback(
    (changedValues: Record<string, any>, activeStepIndex: number) => {
      const fieldName = Object.keys(changedValues)[0];
      const value = changedValues[fieldName];

      setStepFormData((prev) => ({
        ...prev,
        [activeStepIndex]: {
          ...prev[activeStepIndex],
          ...changedValues
        }
      }));

      if (fieldName === 'stepTitle') {
        updateStepTitle(value, activeStepIndex, editedData, setEditedData, updateData);
      } else if (fieldName === 'stepDescription') {
        const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
          if (sIdx === activeStepIndex) {
            return {
              ...step,
              description: value
            };
          }
          return step;
        });
        updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
      } else if (fieldName.startsWith('fieldLabel_')) {
        const idx = parseInt(fieldName.split('_')[1]);
        updateFieldLabel(value, activeStepIndex, idx, editedData, setEditedData, updateData);
      } else if (fieldName.startsWith('fieldName_')) {
        const idx = parseInt(fieldName.split('_')[1]);
        updateFieldName(value, activeStepIndex, idx, editedData, setEditedData, updateData);
      } else if (fieldName.startsWith('fieldType_')) {
        const idx = parseInt(fieldName.split('_')[1]);
        updateFieldType(value, activeStepIndex, idx, editedData, setEditedData, updateData);
      } else if (fieldName.startsWith('fieldRequired_')) {
        const idx = parseInt(fieldName.split('_')[1]);
        updateFieldRequired(value, activeStepIndex, idx, editedData, setEditedData, updateData);
      } else if (fieldName.startsWith('fieldSpan_')) {
        const idx = parseInt(fieldName.split('_')[1]);
        updateFieldSpan(value, activeStepIndex, idx, editedData, setEditedData, updateData);
      } else if (fieldName.startsWith('fieldOptions_')) {
        const idx = parseInt(fieldName.split('_')[1]);
        const options = value.split(',').map((option: string) => ({
          value: option.trim(),
          label: option.trim()
        }));

        const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
          if (sIdx === activeStepIndex) {
            return {
              ...step,
              fields: step.fields.map((field: any, fIdx: number) => {
                if (fIdx === idx) {
                  return {
                    ...field,
                    options
                  };
                }
                return field;
              })
            };
          }
          return step;
        });

        updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
      }
    },
    [editedData, setEditedData, updateData, setStepFormData]
  );

  const debouncedHandler = useMemo(() => debounce(debouncedUpdateFormData, 500), [debouncedUpdateFormData]);

  const updateFormData = useCallback(
    (changedValues: Record<string, any>, activeStepIndex: number) => {
      setStepFormData((prev) => ({
        ...prev,
        [activeStepIndex]: {
          ...prev[activeStepIndex],
          ...changedValues
        }
      }));

      debouncedHandler(changedValues, activeStepIndex);
    },
    [debouncedHandler, setStepFormData]
  );

  const renderFormSteps = () => {
    return (
      <div className="mt-4">
        <Flex justify="space-between" align="center">
          <Text level={4}>Form Steps</Text>
          <AntButton type="primary" onClick={handleAddStep} size="small">
            Add Step
          </AntButton>
        </Flex>

        {/* Step tabs/navigation */}
        {editedData?.steps && editedData.steps.length > 0 && (
          <Flex className="mt-3 mb-2">
            <AntForm.Item className="w-full m-0">
              <Segmented
                block
                options={editedData.steps.map((step: any, index: number) => ({
                  label: step.title || `Step ${index + 1}`,
                  value: index
                }))}
                value={activeStepIndex}
                onChange={(value) => handleStepChange(value as number)}
              />
            </AntForm.Item>
          </Flex>
        )}

        {/* Current step content */}
        {editedData?.steps && editedData.steps.length > 0 && (
          <div className="p-3 border rounded mb-3">
            <Flex justify="space-between" align="start" className="mb-3">
              <Text level={4}>{editedData.steps[activeStepIndex]?.title || `Step ${activeStepIndex + 1}`}</Text>
              {editedData.steps.length > 1 && (
                <AntButton
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteStep(activeStepIndex)}
                />
              )}
            </Flex>

            {/* Step settings */}
            <Flex vertical gap="small" className="mb-4">
              <Form
                form={form}
                hideBtns
                fields={getWizardStepTitleMetadata(editedData.steps[activeStepIndex]?.title || '')}
                onValuesChange={(values: Record<string, any>) => updateFormData(values, activeStepIndex)}
              />
            </Flex>

            {/* Fields in current step */}
            <Text level={4} className="mb-2">
              Fields in this Step
            </Text>

            {editedData.steps[activeStepIndex]?.fields?.length > 0 ? (
              editedData.steps[activeStepIndex].fields.map((field: any, fieldIndex: number) => {
                const fieldType = field.type || field.fieldType;
                const showOptionsField = [
                  FieldDataTypes.radio,
                  FieldDataTypes.checkbox,
                  FieldDataTypes.picklist
                ].includes(fieldType);

                return (
                  <div key={field.id || fieldIndex} className="p-3 border rounded mb-3">
                    <Flex justify="space-between" align="start" className="mb-2">
                      <Text level={4}>Field {fieldIndex + 1}</Text>
                      <AntButton
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveFieldFromStep(activeStepIndex, fieldIndex)}
                      />
                    </Flex>

                    <Form
                      form={form}
                      hideBtns
                      fields={[
                        ...getWizardFieldPropertiesMetadata(fieldIndex),
                        ...(showOptionsField ? getFieldOptionsMetadata(fieldIndex) : [])
                      ]}
                      onValuesChange={(values: Record<string, any>) => updateFormData(values, activeStepIndex)}
                    />
                    {showOptionsField && (
                      <Text level={1} style={{ color: token.colorTextDescription }}>
                        Options separated by commas (e.g. Option 1, Option 2, Option 3)
                      </Text>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center p-4 border rounded bg-gray-50">
                <Text>No fields in this step yet.</Text>
              </div>
            )}

            <AntButton
              type="dashed"
              block
              icon={<PlusOutlined />}
              onClick={() => handleAddFieldToStep(activeStepIndex)}
              className="mt-3"
            >
              Add Field to this Step
            </AntButton>
          </div>
        )}

        {(!editedData?.steps || editedData.steps.length === 0) && (
          <div className="text-center p-4 border rounded bg-gray-50 mt-3">
            <Text>No steps defined yet. Click &apos;Add Step&apos; to create your first step.</Text>
          </div>
        )}
      </div>
    );
  };

  const renderWizardForm = () => {
    if (isEditingWizardSteps) {
      return (
        <>
          <AntButton
            type="primary"
            onClick={() => {
              // Save current form values before switching
              const currentValues = form.getFieldsValue();
              setStepFormData((prev) => ({
                ...prev,
                [activeStepIndex]: currentValues
              }));

              // Update the editedData with current steps data
              updateData((draft: any) => {
                const row = draft.rows.find((r: any) => r.id === editedData.rowId);
                if (row) {
                  const canvas = row.canvases.find((c: any) => c.id === editedData.canvasId);
                  if (canvas) {
                    canvas.fields = canvas.fields.map((field: any) => {
                      if (field.id === editedData.id) {
                        return {
                          ...field,
                          steps: editedData.steps,
                          title: editedData.title,
                          description: editedData.description,
                          showStepIndicator: editedData.showStepIndicator
                        };
                      }
                      return field;
                    });
                  }
                }
              });

              // Update editedData state
              setEditedData((prev: any) => ({
                ...prev,
                steps: editedData.steps,
                title: editedData.title,
                description: editedData.description,
                showStepIndicator: editedData.showStepIndicator
              }));

              setIsEditingWizardSteps(false);
            }}
          >
            Back to Wizard Settings
          </AntButton>
          {renderFormSteps()}
        </>
      );
    }

    return (
      <>
        <Form
          form={form}
          key="form-content"
          fields={fields}
          onValuesChange={handleValuesChange}
          hideBtns
          initialValues={{
            title: editedData?.title,
            description: editedData?.description,
            showStepIndicator: editedData?.showStepIndicator
          }}
        />
        <AntButton
          type="primary"
          onClick={() => {
            // Save current form values before switching
            const currentValues = form.getFieldsValue();
            setStepFormData((prev) => ({
              ...prev,
              [activeStepIndex]: currentValues
            }));

            // Initialize form with current steps data
            if (editedData?.steps?.length > 0) {
              const initialValues: any = {
                stepTitle: editedData.steps[activeStepIndex]?.title || '',
                stepDescription: editedData.steps[activeStepIndex]?.description || ''
              };

              if (editedData.steps[activeStepIndex]?.fields?.length > 0) {
                editedData.steps[activeStepIndex].fields.forEach((field: any, idx: number) => {
                  initialValues[`fieldLabel_${idx}`] = field.label || '';
                  initialValues[`fieldName_${idx}`] = field.name || '';
                  initialValues[`fieldType_${idx}`] = field.type || '';
                  initialValues[`fieldRequired_${idx}`] =
                    field.rules?.some((rule: any) => rule.required === true) || false;
                  initialValues[`fieldSpan_${idx}`] = field.span || 24;
                });
              }

              setStepFormData((prev) => ({
                ...prev,
                [activeStepIndex]: initialValues
              }));
              form.setFieldsValue(initialValues);
            }

            setIsEditingWizardSteps(true);
          }}
          className="mt-4"
        >
          Edit Form Steps
        </AntButton>
      </>
    );
  };

  return (
    <ConfigProvider theme={{ components: { Dropdown: dropdownSidebarConfig } }}>
      <Wrapper vertical align="center" gap="large" style={{ borderRadius: 8 }}>
        <div className="w-full h-full overflow-auto" key={fieldsRegKey}>
          <ItemsWrapper vertical className="h-full">
            {isEditing ? (
              <Flex vertical gap={8}>
                <Flex justify="space-between" align="center">
                  <Text level={3} style={{ color: token.colorPrimary }}>
                    Edit {editedData?.label}
                  </Text>
                  <AntButton icon={<CloseOutlined />} onClick={handleCancelEditing} />
                </Flex>
                <Flex justify="center">
                  <Segmented
                    size="large"
                    rootClassName="mx-auto"
                    value={currentTab}
                    options={[
                      'Content',
                      ...(editedData?.key === 'table' ||
                      editedData?.key === 'image' ||
                      editedData?.key === 'video' ||
                      editedData?.key === 'contract' ||
                      editedData?.key === 'wizard'
                        ? []
                        : ['Style'])
                    ]}
                    onChange={(val) => handleChangeTab(val as string)}
                  />
                </Flex>
                <StyledCollapse
                  collapsible="header"
                  defaultActiveKey={[editedData?.label + '1']}
                  key={editedData?.label}
                  items={[
                    {
                      key: editedData?.label + '1',
                      label: <Text className="capitalize">{editedData?.label}</Text>,
                      children: (
                        <Flex vertical gap={token.padding}>
                          {currentTab === 'Content' ? (
                            <>
                              {editedData.key === 'image' && previewImage && (
                                <Image
                                  src={previewImage}
                                  alt="Preview"
                                  className="rounded-lg"
                                  style={{ maxWidth: '100%', maxHeight: '200px' }}
                                />
                              )}
                              {editedData.key === 'video' && previewVideo && (
                                <video controls style={{ maxWidth: '100%', maxHeight: '200px' }}>
                                  <source src={previewVideo} type="video/mp4" />
                                  Your browser does not support the video tag.
                                </video>
                              )}
                              {editedData.key === 'list' ? (
                                <DynamicForm
                                  disableAdd={false}
                                  form={form}
                                  title="Items"
                                  listName="items"
                                  hideHeaderNames
                                  fields={getDynamicListMetadata()}
                                  onValuesChange={handleValuesChange}
                                />
                              ) : editedData.key === 'dropdown' ? (
                                <DynamicForm
                                  disableAdd={false}
                                  form={form}
                                  title="Options"
                                  listName="options"
                                  hideHeaderNames
                                  fields={getDynamicDropdownMetadata()}
                                  onValuesChange={handleValuesChange}
                                />
                              ) : editedData.key === 'icon' ? (
                                <IconDropdown selectedIcon={selectedIcon} setSelectedIcon={setSelectedIcon} />
                              ) : editedData.key === 'wizard' ? (
                                <>{renderWizardForm()}</>
                              ) : editedData.key === 'customSection' ? (
                                <>
                                  <Form
                                    form={form}
                                    key="form-content"
                                    fields={fields}
                                    onValuesChange={handleValuesChange}
                                    hideBtns
                                  />
                                  <DynamicForm
                                    disableAdd={false}
                                    form={form}
                                    title="Tabs"
                                    listName="tabs"
                                    hideHeaderNames
                                    fields={getDynamicCustomSectionTabMetadata()}
                                    onValuesChange={handleValuesChange}
                                  />
                                </>
                              ) : (
                                <Form
                                  form={form}
                                  key="form-content"
                                  fields={fields}
                                  onValuesChange={handleValuesChange}
                                  hideBtns
                                />
                              )}
                            </>
                          ) : (
                            <Form
                              form={form}
                              key="form-style"
                              fields={getDynamicStyleMetadata()}
                              onValuesChange={handleValuesChange}
                              hideBtns
                            />
                          )}
                        </Flex>
                      )
                    }
                  ]}
                />
              </Flex>
            ) : (
              <Flex vertical gap={8}>
                <Flex justify="space-between" align="center">
                  <Text level={2} style={{ color: token.colorPrimary }}>
                    Elements
                  </Text>
                  <AntButton icon={<CloseOutlined />} onClick={handleCloseSidebar} />
                </Flex>
                <SearchBox
                  size="large"
                  onChange={(event) => onSearchInputChange(event)}
                  placeholder="Search something..."
                />
                {collapses.map((collapse) => (
                  <StyledCollapse
                    collapsible="header"
                    defaultActiveKey={[collapse + '1']}
                    key={collapse}
                    items={[
                      {
                        key: collapse + '1',
                        label: <Text className="capitalize">{collapse}</Text>,
                        children: (
                          <Row gutter={[16, 16]}>
                            {(getCollapseItems(collapse) || []).map((item) => (
                              <DraggableSidebarField key={item.key} field={item} token={token} />
                            ))}
                          </Row>
                        )
                      }
                    ]}
                  />
                ))}
              </Flex>
            )}
          </ItemsWrapper>
        </div>
      </Wrapper>
    </ConfigProvider>
  );
});

DynamicSidebarLeft.displayName = 'DynamicSidebarLeft';

export default DynamicSidebarLeft;
