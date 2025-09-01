import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';

import { CaretRightOutlined } from '@ant-design/icons';
import {
  Form as AntForm,
  Checkbox,
  Col,
  Collapse,
  Radio,
  Row,
  Skeleton,
  theme,
  Alert,
  Button,
  Flex,
  Modal as AntModal,
  Divider
} from 'antd';
import dayjs from 'dayjs';
import { filter, find, includes, isEmpty, map, some, startCase } from 'lodash';
import styled from 'styled-components';

import Form from '@/components/common/form/Form';
import { getClauseMetadata } from '@/components/common/metadata/clm';
import { generateModalTitle } from '@/components/common/modal/helper';
import Empty from '@/components/custom/Empty';
import { SearchBox } from '@/components/custom/Input';
import Modal from '@/components/custom/Modal';
import Pagination from '@/components/custom/Pagination';
import { Text, Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useFilterClm from '@/hooks/useFilterClm';
import {
  useGetAllTagsQuery,
  useGetClmObjectQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  usePostClauseGenerationObjectMutation,
  usePostClmObjectMutation
} from '@/redux/actions';
import { clm_types } from '@/types/api';
import { IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { mapFormTags } from '@/utils/tag';

import ClauseFieldPalette from './ClauseFieldPalette';

const CollapseStyled = styled(Collapse)`
  .ant-collapse-header {
    background: ${(props) => props.theme.antd.colorBgBase};
  }
  .ant-collapse-header-text {
    flex: auto !important;
  }
  .ant-collapse-content {
    background: ${(props) => props.theme.antd.colorBgBase};
  }
`;

type Props = {
  contract?: IContract;
  mode?: Mode;
  open: boolean;
  editedData?: any;
  fromContract?: boolean;
  onClose: () => void;
  onRefetch?: () => any;
};

const ClauseFormModal: React.FC<Props> = ({ contract, mode, open, editedData, fromContract, onClose, onRefetch }) => {
  const fontChangeRef = useRef(false);

  const { token } = theme.useToken();
  const {
    filter: filterClauses,
    filterConfig,
    data: filteredData,
    isLoading: filtering
  } = useFilterClm({ type: clm_types.clauses });

  const [clauseForm] = AntForm.useForm();
  const [clauseInsertForm] = AntForm.useForm();

  const [radio, setRadio] = useState<'new' | 'existing'>('new');
  const [selectedClauses, setSelectedClauses] = useState<string[]>([]);
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [aiError, setAiError] = useState<string>('');
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [showAiSuggestion, setShowAiSuggestion] = useState<boolean>(false);
  const [editFields, setEditFields] = useState<IMetadata[]>([]);
  const [editInsertFields, setEditInsertFields] = useState<IMetadata[]>([]);
  const [isFormDirty, setIsFormDirty] = useState<boolean>(false);

  const [selectedFont, setSelectedFont] = useState<string>(editedData?.formattedClauseText || 'Reddit Sans');
  const [showFontAndFieldsPanel, setShowFontAndFieldsPanel] = useState<boolean>(false);

  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const clauseDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Clm.clause, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: !mode }
  );
  const allTagsQuery = useGetAllTagsQuery(true);
  const allClausesByContractIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contract?.id}` },
    { skip: !contract?.id }
  );

  const [upsertClause, { isLoading }] = usePostClmObjectMutation();
  const [upsertEntityClause, { isLoading: upsertingEntityClause }] = usePostClmObjectMutation();
  const [upsertClauserev] = usePostClauseGenerationObjectMutation();
  const [upsertClausegen] = usePostClauseGenerationObjectMutation();

  const handleApiCall = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      setAiSuggestion('');
      setAiError('');
      setAiStatus('loading');
      setShowAiSuggestion(true);

      const formValues = clauseForm.getFieldsValue();
      const isClauseTextEmpty = !formValues.clauseText || formValues.clauseText.trim() === '';

      const basePayload = {
        clauseAppliedTo: formValues.clauseAppliedTo || '',
        category: formValues.category || '',
        subCategory: formValues.subCategory || '',
        clauseName: formValues.clauseName || '',
        additionalContext: formValues.clauseText || ''
      };

      const payload = isClauseTextEmpty ? basePayload : { ...basePayload, clauseText: formValues.clauseText };

      try {
        const mutation = isClauseTextEmpty ? upsertClausegen : upsertClauserev;
        const pathName = isClauseTextEmpty ? 'clauses' : 'clauses/revisions';

        const response = await mutation({
          pathName,
          requestBody: payload
        }).unwrap();

        const suggestedText = isClauseTextEmpty ? response?.suggestedText : response?.revisedClause;

        if (suggestedText) {
          setAiSuggestion(suggestedText);
          setAiStatus('success');

          // Force update the form field immediately
          setTimeout(() => {
            clauseForm.setFieldsValue({ aiSuggestion: suggestedText });
            clauseInsertForm.setFieldsValue({ aiSuggestion: suggestedText });
          }, 100);
        } else {
          setAiSuggestion('No suggestion available');
          setAiStatus('success');
          setTimeout(() => {
            clauseForm.setFieldsValue({ aiSuggestion: 'No suggestion available' });
            clauseInsertForm.setFieldsValue({ aiSuggestion: 'No suggestion available' });
          }, 100);
        }
      } catch (error: any) {
        const errorMsg = error?.data?.detail?.[0]?.msg || error?.error || 'Failed to generate or revise clause';
        setAiError(errorMsg);
        setAiStatus('error');

        // Force update the form field with error message
        setTimeout(() => {
          clauseForm.setFieldsValue({ aiSuggestion: errorMsg });
          clauseInsertForm.setFieldsValue({ aiSuggestion: errorMsg });
        }, 100);
      }
    },
    [clauseForm, clauseInsertForm, upsertClausegen, upsertClauserev]
  );

  // Apply AI suggestion to clauseText
  const handleApplyAiSuggestion = useCallback(() => {
    if (aiSuggestion && aiStatus === 'success') {
      clauseForm.setFieldsValue({ clauseText: aiSuggestion });
      clauseInsertForm.setFieldsValue({ clauseText: aiSuggestion });
      setIsFormDirty(true);
    }
  }, [aiSuggestion, aiStatus, clauseForm, clauseInsertForm]);

  const handleToggleFontAndFieldsPanel = useCallback(() => {
    setShowFontAndFieldsPanel((prev) => !prev);
  }, []);

  const handleFontChange = useCallback(
    (value: string) => {
      const currentValues = clauseForm.getFieldsValue();
      const hasUserInput = Object.values(currentValues).some((val) => val && val !== '');
      setSelectedFont(value);
      setIsFormDirty(true);

      if (hasUserInput) {
        fontChangeRef.current = true;
        setSelectedFont(value);

        setTimeout(() => {
          clauseForm.setFieldsValue(currentValues);
          fontChangeRef.current = false;
        }, 0);
      } else {
        setSelectedFont(value);
      }
    },
    [clauseForm]
  );

  const fontAndFieldsProps = useMemo(
    () => ({
      fontPickerProps: {
        value: selectedFont,
        onChange: handleFontChange
      },
      showPanel: showFontAndFieldsPanel,
      onTogglePanel: handleToggleFontAndFieldsPanel
    }),
    [selectedFont, handleFontChange, showFontAndFieldsPanel, handleToggleFontAndFieldsPanel]
  );

  useEffect(() => {
    if (clauseDefQuery?.isSuccess) {
      const metadata = getClauseMetadata({
        entityDef: clauseDefQuery?.data,
        selectionMap: selectOptionsQuery?.data,
        tagOptions: allTagsQuery.data,
        onAiButtonClick: handleApiCall,
        fontAndFieldsProps,
        mode
      });
      const editFlds: IMetadata[] = filter(metadata, (e: IMetadata) => e?.isEditable);

      if (showFontAndFieldsPanel) {
        const fontAndContentField: IMetadata = {
          cellClass: 'cell',
          name: 'fontAndContent',
          type: 'empty',
          hide: false,
          isEditable: true,
          isViewable: true,
          labelRenderer: (
            <ClauseFieldPalette
              fontPickerProps={fontAndFieldsProps.fontPickerProps}
              formInstance={clauseForm}
              showFontPicker={true}
              style={{ width: '100%', height: '675px' }}
              enableDropZone={true}
              dropTargetFieldName="clauseText"
              dropPlaceholder="Enter clause text... (Drag fields here from Insert Fields panel)"
              setIsFormDirty={setIsFormDirty}
            />
          ),
          rows: 12,
          span: 24
        };

        const clauseTextIndex = editFlds.findIndex((field) => field.name === 'clauseText');
        // editFlds.push(fontAndContentField);
        if (clauseTextIndex !== -1) {
          editFlds.splice(clauseTextIndex + 1, 0, fontAndContentField);
        } else {
          editFlds.push(fontAndContentField);
        }
      }

      if (showAiSuggestion) {
        const aiSuggestionField: IMetadata = {
          cellClass: 'cell',
          name: 'aiSuggestion',
          type: 'textArea',
          label: 'AI Suggestion',
          isEditable: false,
          isViewable: true,
          rows: 10,
          span: 24
        };
        const clauseTextIndex = editFlds.findIndex((field) => field.name === 'clauseText');
        const fontPanelIndex = editFlds.findIndex((field) => field.name === 'fontAndContent');

        let insertIndex;
        if (showFontAndFieldsPanel && fontPanelIndex !== -1) {
          insertIndex = fontPanelIndex + 1;
        } else if (clauseTextIndex !== -1) {
          insertIndex = clauseTextIndex + 1;
        } else {
          insertIndex = editFlds.length;
        }
        editFlds.splice(insertIndex, 0, aiSuggestionField);
      }

      setEditFields(
        filter(
          editFlds,
          (item) =>
            !includes(
              ['clauseText', 'preferredClause', 'alternativeClause', 'aiSuggestion', 'fontAndContent'],
              item.name
            )
        )
      );

      setEditInsertFields(
        filter(editFlds, (item) =>
          includes(['clauseText', 'preferredClause', 'alternativeClause', 'fontAndContent', 'aiSuggestion'], item.name)
        )
      );
      if (editedData && !fontChangeRef.current) {
        clauseForm.setFieldsValue({ ...editedData });
        clauseInsertForm.setFieldsValue({ ...editedData });
        clauseForm.setFieldsValue({
          expirationDate: editedData?.expirationDate ? dayjs(editedData?.expirationDate) : dayjs()
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    clauseDefQuery,
    selectOptionsQuery,
    allTagsQuery,
    editedData,
    clauseForm,
    clauseInsertForm,
    showAiSuggestion,
    aiSuggestion, // Added dependency
    aiError, // Added dependency
    selectedFont,
    showFontAndFieldsPanel,
    fontAndFieldsProps,
    mode,
    handleApiCall
  ]);

  useEffect(() => {
    if (editedData?.formattedClauseText) {
      setSelectedFont(editedData.formattedClauseText);
    }
  }, [editedData?.formattedClauseText]);

  useEffect(() => {
    if (showAiSuggestion && (aiSuggestion || aiError)) {
      const suggestionValue = aiError || aiSuggestion;

      // Use a longer timeout to ensure fields are rendered
      const timeoutId = setTimeout(() => {
        try {
          clauseForm.setFieldsValue({ aiSuggestion: suggestionValue });
          clauseInsertForm.setFieldsValue({ aiSuggestion: suggestionValue });

          // Force form validation/update
          clauseForm.validateFields(['aiSuggestion']).catch(() => {});
          clauseInsertForm.validateFields(['aiSuggestion']).catch(() => {});
        } catch (error) {
          console.warn('Error setting AI suggestion field:', error);
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    }
  }, [aiSuggestion, aiError, showAiSuggestion, clauseForm, clauseInsertForm]);

  const handleCancel = (fromSave: boolean = false) => {
    // Skip confirmation if called from save or in Create mode
    if (fromSave || mode === Mode.Create) {
      onClose();
      setRadio('new');
      clauseForm.resetFields();
      setSelectedClauses([]);
      setAiSuggestion('');
      setAiError('');
      setAiStatus('idle');
      setShowAiSuggestion(false);
      setIsFormDirty(false);
      return;
    }
    // Show confirmation modal for unsaved changes in Edit mode
    if (isFormDirty || selectedClauses.length > 0) {
      AntModal.confirm({
        title: 'Would you like to save these changes?',
        okText: 'Save',
        cancelText: 'Exit',
        onOk: () => {
          clauseForm.submit();
        },
        onCancel: () => {
          onClose();
          setRadio('new');
          clauseForm.resetFields();
          setSelectedClauses([]);
          setAiSuggestion('');
          setAiError('');
          setAiStatus('idle');
          setShowAiSuggestion(false);
          setIsFormDirty(false);
          setShowFontAndFieldsPanel(false);
        }
      });
    } else {
      onClose();
      setRadio('new');
      clauseForm.resetFields();
      setSelectedClauses([]);
      setAiSuggestion('');
      setAiError('');
      setAiStatus('idle');
      setShowAiSuggestion(false);
      setIsFormDirty(false);
      setShowFontAndFieldsPanel(false);
    }
  };

  const handleSubmit = async (values?: any) => {
    let payload: any;
    if (radio === 'existing' && mode === Mode.Create) {
      if (!filteredData?.data) return;
      payload = map(selectedClauses, (id) => {
        const foundCl = find(filteredData.data, (cl) => cl.id === id);
        if (!foundCl) return null;
        return {
          ...foundCl,
          ...(editedData
            ? {
                entityId: editedData?.parentId,
                entityName: editedData?.parentName,
                entityType: editedData?.parentType
              }
            : { entityId: contract?.id, entityName: contract?.name, entityType: 'contract' }),
          tags: mapFormTags(allTagsQuery?.data, values?.tags)
        };
      }).filter(Boolean);
    } else {
      const insertFormVals = clauseInsertForm.getFieldsValue();
      payload = {
        ...editedData,
        ...values,
        clauseText: insertFormVals.clauseText || '',
        preferredClause: insertFormVals.preferredClause || '',
        alternativeClause: insertFormVals.alternativeClause || '',
        entityId: contract?.id,
        entityName: contract?.name,
        entityType: 'contract',
        tags: mapFormTags(allTagsQuery?.data, values?.tags),
        formattedClauseText: selectedFont
      };
    }

    if (values.expirationDate) {
      payload.expirationDate = Math.floor(new Date(values.expirationDate).getTime());
    }
    // console.log({payload});
    let response = null;
    if (fromContract) {
      response = await upsertEntityClause({
        pathName: ApiPathNames.Clm.clause_association,
        requestBody: Array.isArray(payload) ? payload : [payload]
      });
    } else {
      response = await upsertClause({
        pathName: ApiPathNames.Clm.clauses,
        requestBody: payload
      });
    }
    dispatchResponseMessage({
      response,
      entity: 'Contract-Clause Association',
      name: payload.name || 'Clause',
      type: 'save'
    });
    setIsFormDirty(false);
    setSelectedClauses([]);
    setRadio('new');
    clauseForm.resetFields();
    setAiSuggestion('');
    setAiError('');
    setAiStatus('idle');
    setShowAiSuggestion(false);
    handleCancel(true);
    onRefetch?.();
  };

  const handleSelectClause = (id: string) => {
    setSelectedClauses((prev: string[]) => (includes(prev, id) ? filter(prev, (cl) => cl !== id) : [...prev, id]));
    setIsFormDirty(true);
  };

  const handlePaginationChange = (page: number, size: number) => {
    filterClauses({ ...filterConfig, page: page - 1, size });
    setSelectedClauses([]);
  };

  return (
    <Modal
      title={generateModalTitle([
        mode === Mode.Create ? 'Clause' : 'Edit Clause',
        mode === Mode.Create ? 'Create' : `${editedData?.clauseName || 'Clause'}`
      ])}
      loading={isLoading || upsertingEntityClause}
      open={open}
      onCancel={() => handleCancel(false)}
      onOk={radio === 'new' ? clauseForm.submit : handleSubmit}
      okText={radio === 'new' ? 'Create' : 'Save'}
      width={1100}
    >
      {/* <Title className="mb-3">Details</Title> */}

      {aiStatus === 'loading' && (
        <Alert
          message="Generating AI suggestion..."
          type="info"
          showIcon
          closable
          onClose={() => setAiStatus('idle')}
          style={{ marginBottom: 16 }}
        />
      )}

      {aiStatus === 'success' && aiSuggestion && !aiError && (
        <div style={{ marginBottom: 16 }}>
          <Alert
            message="AI suggestion generated"
            type="success"
            showIcon
            closable
            onClose={() => setAiStatus('idle')}
          />
          <Button
            type="primary"
            onClick={handleApplyAiSuggestion}
            style={{ marginTop: 8 }}
            disabled={!aiSuggestion || aiStatus !== 'success'}
          >
            Apply AI Suggestion
          </Button>
        </div>
      )}
      {aiStatus === 'error' && aiError && (
        <Alert
          message="AI suggestion generation failed"
          description={aiError}
          type="error"
          showIcon
          closable
          onClose={() => setAiStatus('idle')}
          style={{ marginBottom: 16 }}
        />
      )}

      {fromContract && mode === Mode.Create && (
        <Radio.Group className="mb-3" value={radio} onChange={(e) => setRadio(e.target.value)}>
          <Radio value="new">New</Radio>
          <Radio value="existing">Existing</Radio>
        </Radio.Group>
      )}
      {radio === 'new' && (
        <>
          <Form
            form={clauseForm}
            fields={editFields}
            submitting={isLoading || upsertingEntityClause}
            onFinish={handleSubmit}
            hideBtns
            onFieldsChange={() => setIsFormDirty(true)}
          />
          <Divider style={{ borderColor: token.colorBorder }} />
          <Form
            form={clauseInsertForm}
            fields={[]}
            submitting={isLoading || upsertingEntityClause}
            onFinish={handleSubmit}
            hideBtns
            onFieldsChange={() => setIsFormDirty(true)}
          >
            <Row gutter={16}>
              <Col span={showFontAndFieldsPanel ? 12 : 24}>
                <Form
                  form={clauseInsertForm}
                  fields={editInsertFields.filter((field) =>
                    ['clauseText', 'preferredClause', 'alternativeClause', 'aiSuggestion'].includes(
                      field.name as string
                    )
                  )}
                  submitting={isLoading || upsertingEntityClause}
                  onFinish={handleSubmit}
                  hideBtns
                  onFieldsChange={() => setIsFormDirty(true)}
                />
              </Col>
              <Col span={12}>
                <Form
                  form={clauseInsertForm}
                  fields={editInsertFields.filter((field) => field.name === 'fontAndContent')}
                  submitting={isLoading || upsertingEntityClause}
                  onFinish={handleSubmit}
                  hideBtns
                  onFieldsChange={() => setIsFormDirty(true)}
                />
              </Col>
            </Row>
          </Form>
        </>
      )}

      {radio === 'existing' && (
        <div className="px-2 py-3 rounded-lg" style={{ border: `1px solid ${token.colorBorder}` }}>
          <Flex className="items-center justify-between mb-3">
            <Title>All Clauses</Title>
            <SearchBox
              className="w-[350px]"
              size="middle"
              placeholder="Search clauses"
              onChange={(e) =>
                filterClauses({
                  ...filterConfig,
                  options: { ...filterConfig.options, clauseName: e.target.value },
                  page: 0
                })
              }
            />
          </Flex>
          <Row className="mb-2">
            <Col span={2} />
            <Col span={11}>
              <Title>Name</Title>
            </Col>
            <Col span={11}>
              <Title>Clause Applied To</Title>
            </Col>
          </Row>
          <div className="h-[314px] overflow-auto">
            {filtering ? (
              <Skeleton active paragraph={{ rows: 10 }} />
            ) : isEmpty(filteredData?.data) ? (
              <Empty type="colorful" />
            ) : (
              map(filteredData?.data, (clause) => {
                const foundClause = some(allClausesByContractIdQuery.data, (cl) => cl.id === clause.id);
                return (
                  <CollapseStyled
                    className="mb-0.25"
                    collapsible="header"
                    expandIconPosition="end"
                    expandIcon={({ isActive }: { isActive?: boolean }) => (
                      <CaretRightOutlined rotate={isActive ? 90 : 0} />
                    )}
                    items={[
                      {
                        key: clause.id,
                        label: (
                          <Flex>
                            <div
                              style={{ width: '100%' }}
                              onClick={(e) => {
                                if (!foundClause) {
                                  e.stopPropagation();
                                  handleSelectClause(clause.id);
                                }
                              }}
                            >
                              <Row>
                                <Col span={2}>
                                  <Checkbox
                                    disabled={foundClause}
                                    checked={includes(selectedClauses, clause.id) || foundClause}
                                  />
                                </Col>
                                <Col span={11}>
                                  <Text level={1}>{clause.clauseName}</Text>
                                </Col>
                                <Col span={11}>
                                  <Text level={1}>{clause.clauseAppliedTo || '-'}</Text>
                                </Col>
                              </Row>
                            </div>
                          </Flex>
                        ),
                        children: (
                          <Flex vertical>
                            {map(['category', 'subCategory', 'clauseText'], (field) => (
                              <Text level={2}>
                                <span className="mr-2" style={{ color: token.colorTextDescription }}>
                                  {startCase(field)}:
                                </span>
                                {clause[field] || 'None'}
                              </Text>
                            ))}
                          </Flex>
                        )
                      }
                    ]}
                  />
                );
              })
            )}
          </div>
          <Pagination
            className="pt-3 text-right"
            total={filteredData?.totalElements}
            current={filteredData?.currentPage}
            showTotal={(total) => `Total ${total} items`}
            showSizeChanger
            defaultPageSize={10}
            onChange={handlePaginationChange}
          />
        </div>
      )}
    </Modal>
  );
};

export default ClauseFormModal;
