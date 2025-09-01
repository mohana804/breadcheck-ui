import React, { useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Alert, Button, Input, Tooltip } from 'antd';
import { filter } from 'lodash';
import styled from 'styled-components';

import Form from '@/components/common/form/Form';
import { getClauseMetadata } from '@/components/common/metadata/clm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetSelectOptionsQuery,
  useGetMetabenchObjByNameQuery,
  useGetAllTagsQuery,
  usePostClauseGenerationObjectMutation,
  usePostClmObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';

const Container = styled.div`
  padding: 0 12px;
`;

const SectionContainer = styled.div`
  margin-bottom: 16px;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const SectionLabel = styled.label`
  font-weight: bold;
  margin: 0;
`;

const AILabel = styled.label`
  display: block;
  font-weight: bold;
`;

const StyledTextArea = styled(Input.TextArea)`
  background-color: #f4f6fa;
  resize: none;
  border-radius: 8px;
  border: 1.5px solid #d1d5db;
  font-size: 16px;
  min-height: 120px;
  padding: 14px 16px;
  color: #222;
  box-shadow: 0 2px 8px rgba(80, 120, 200, 0.06);
  transition:
    border 0.2s,
    box-shadow 0.2s;

  &:focus {
    border-color: #1677ff;
    box-shadow: 0 0 0 2px #1677ff22;
  }
`;

const CustomTextArea = styled.textarea`
  width: 100%;
  padding: 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
`;

const AlertContainer = styled.div`
  margin-bottom: 16px;

  .ant-alert {
    margin-bottom: 16px;
  }
`;

const StyledButton = styled(Button)`
  margin-top: 8px;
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

const HideFontInsertBtn = styled.div`
  .font-insert-fields-btn {
    display: none !important;
  }
`;

interface ClauseFormProps {
  initialValues?: any;
  onValuesChange?: (values: any) => void; //eslint-disable-line
  onClauseSelect?: (clause: any) => void; //eslint-disable-line
  onSubmitResponse?: (response: any) => void; //eslint-disable-line
  setSaveLoading?: (loading: boolean) => void; //eslint-disable-line
}

const ALLOWED_FIELDS = ['clauseName', 'clauseAppliedTo', 'category', 'subCategory', 'clauseText'];
const REQUIRED_FIELDS = ['clauseName', 'clauseAppliedTo', 'category', 'clauseText'];

const ClauseGenerator = forwardRef<any, ClauseFormProps>(
  ({ initialValues, onValuesChange, onClauseSelect, onSubmitResponse, setSaveLoading }, ref) => {
    const [clauseForm] = AntForm.useForm();
    const [editFields, setEditFields] = useState<IMetadata[]>([]);
    const [aiSuggestion, setAiSuggestion] = useState<string>('');
    const [aiError, setAiError] = useState<string>('');
    const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [showAiSuggestion, setShowAiSuggestion] = useState<boolean>(false);
    const [showOnlyAiSuggestion, setShowOnlyAiSuggestion] = useState<boolean>(false);
    const [isApplied, setIsApplied] = useState<boolean>(false);

    const selectOptionsQuery = useGetSelectOptionsQuery({});
    const clauseDefQuery = useGetMetabenchObjByNameQuery({
      name: EntityNames.Clm.clause,
      pathName: ApiPathNames.Metabench.entity_definition
    });
    const allTagsQuery = useGetAllTagsQuery(true);
    const [upsertClausegen] = usePostClauseGenerationObjectMutation();
    const [upsertClause] = usePostClmObjectMutation();

    useImperativeHandle(ref, () => ({
      submit: () => {
        clauseForm.submit();
      }
    }));

    const handleApiCall = useCallback(
      async (e: React.MouseEvent) => {
        e.preventDefault();
        setAiSuggestion('');
        setAiError('');

        try {
          await clauseForm.validateFields(REQUIRED_FIELDS);
        } catch (errorInfo) {
          return;
        }

        const formValues = clauseForm.getFieldsValue();
        setAiStatus('loading');
        setShowAiSuggestion(true);

        const isClauseTextEmpty = !formValues.clauseText?.trim();
        const pathName = isClauseTextEmpty ? 'clauses' : 'clauses/revisions';

        const payload = {
          clauseAppliedTo: formValues.clauseAppliedTo || '',
          category: formValues.category || '',
          subCategory: formValues.subCategory || '',
          clauseName: formValues.clauseName || '',
          additionalContext: formValues.clauseText || '',
          ...(formValues.clauseText && { clauseText: formValues.clauseText })
        };

        try {
          const response = await upsertClausegen({
            pathName,
            requestBody: payload
          }).unwrap();

          const suggestedText = isClauseTextEmpty ? response?.suggestedText : response?.revisedClause;
          setAiSuggestion(suggestedText || 'No suggestion available');
          setAiStatus('success');
          setShowOnlyAiSuggestion(true);
        } catch (error: any) {
          const errorMsg = error?.data?.detail?.[0]?.msg || error?.error || 'Failed to generate or revise clause';
          setAiError(errorMsg);
          setAiStatus('error');
        }
      },
      [clauseForm, upsertClausegen]
    );
    const handleApplyAiSuggestion = () => {
      if (aiSuggestion) {
        clauseForm.setFieldsValue({ clauseText: aiSuggestion });
        setIsApplied(true);
        if (onValuesChange) {
          const formValues = clauseForm.getFieldsValue();
          onValuesChange({ ...formValues, clauseText: aiSuggestion });
        }
      }
    };

    const handleCancelAiSuggestion = () => {
      setShowOnlyAiSuggestion(false);
      setShowAiSuggestion(false);
      setAiStatus('idle');
      setAiSuggestion('');
      setAiError('');
      setIsApplied(false);
    };
    const handleAddClause = () => {
      if (!isApplied || !onClauseSelect) return;

      const clauseText = clauseForm.getFieldValue('clauseText');
      onClauseSelect({ clauseText });
    };

    useEffect(() => {
      if (clauseDefQuery?.isSuccess) {
        const metadata = getClauseMetadata({
          entityDef: clauseDefQuery?.data,
          selectionMap: selectOptionsQuery?.data,
          tagOptions: allTagsQuery.data,
          onAiButtonClick: handleApiCall
        });
        const allowedFields = ALLOWED_FIELDS;
        const editFields: IMetadata[] = filter(
          metadata,
          (e: IMetadata) => e?.isEditable && typeof e.name === 'string' && allowedFields.includes(e.name)
        ).map((field) => ({
          ...field,
          span: 24,
          rules: REQUIRED_FIELDS.includes(field.name as string)
            ? [{ required: true, message: `Please enter ${field.label || field.name}` }]
            : field.rules || []
        }));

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
          const clauseTextIndex = editFields.findIndex((field) => field.name === 'clauseText');
          if (clauseTextIndex !== -1) {
            editFields.splice(clauseTextIndex + 1, 0, aiSuggestionField);
          } else {
            editFields.push(aiSuggestionField);
          }
        }
        setEditFields(editFields);

        if (initialValues) {
          clauseForm.setFieldsValue({ ...initialValues });
        }
      }
    }, [clauseDefQuery, selectOptionsQuery, allTagsQuery, initialValues, clauseForm, showAiSuggestion, handleApiCall]);

    useEffect(() => {
      if (showAiSuggestion) {
        clauseForm.setFieldsValue({
          aiSuggestion: aiError || aiSuggestion
        });
      }
    }, [aiSuggestion, aiError, clauseForm, showAiSuggestion]);
    const handleValuesChange = (changedValues: any, allValues: any) => {
      onValuesChange?.(allValues);
    };

    const handleFinish = async (values: any) => {
      setSaveLoading?.(true);
      const payload = { ...values };
      try {
        const response = await upsertClause({
          pathName: ApiPathNames.Clm.clauses,
          requestBody: payload
        }).unwrap();

        if (typeof onSubmitResponse === 'function') {
          onSubmitResponse(response);
        }
      } catch (error) {
        if (typeof onSubmitResponse === 'function') {
          onSubmitResponse(error);
        }
      } finally {
        setSaveLoading?.(false);
      }
    };

    const showAISuggestionView = showOnlyAiSuggestion && aiStatus === 'success' && aiSuggestion;
    return (
      <Container>
        {showAISuggestionView && (
          <div>
            <SectionContainer>
              <HeaderRow>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SectionLabel>Clause Text:</SectionLabel>
                  <Tooltip
                    title="Position your cursor in the document, then click 'Add' to insert the clause."
                    placement="top"
                    mouseEnterDelay={0.3}
                  >
                    <StyledInfoIcon />
                  </Tooltip>
                </div>
                <Button type="primary" size="small" disabled={!isApplied} onClick={handleAddClause}>
                  + Add
                </Button>
              </HeaderRow>
              <StyledTextArea
                value={clauseForm.getFieldValue('clauseText') || ''}
                readOnly
                rows={8}
                placeholder="No clause text yet"
              />
            </SectionContainer>
            <AntForm.Item>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '8px' }}>
                <AILabel>AI Suggestion:</AILabel>
                <Tooltip
                  title="Click Apply to use the AI Suggestion as Clause Text, then you can click Add in Clause Text to insert it."
                  placement="top"
                  mouseEnterDelay={0.3}
                >
                  <StyledInfoIcon />
                </Tooltip>
              </div>
              <SectionContainer>
                <CustomTextArea
                  value={aiSuggestion}
                  onChange={(e) => setAiSuggestion(e.target.value)}
                  rows={10}
                  placeholder="Edit AI suggestion before applying..."
                />
              </SectionContainer>
              <ButtonGroup>
                <Button type="primary" onClick={handleApplyAiSuggestion}>
                  Apply to Clause Text
                </Button>
                <Button onClick={handleCancelAiSuggestion}>Cancel</Button>
              </ButtonGroup>{' '}
            </AntForm.Item>
          </div>
        )}
        <div style={{ display: showOnlyAiSuggestion ? 'none' : 'block' }}>
          {aiStatus === 'loading' && (
            <AlertContainer>
              <Alert
                message="Generating AI suggestion..."
                type="info"
                showIcon
                closable
                onClose={() => setAiStatus('idle')}
              />
            </AlertContainer>
          )}
          {aiStatus === 'success' && aiSuggestion && (
            <AlertContainer>
              <Alert
                message="AI suggestion generated"
                type="success"
                showIcon
                closable
                onClose={() => setAiStatus('idle')}
              />
              <StyledButton type="primary" onClick={handleApplyAiSuggestion} disabled={!aiSuggestion}>
                Apply AI Suggestion
              </StyledButton>
            </AlertContainer>
          )}
          {aiStatus === 'error' && aiError && (
            <AlertContainer>
              <Alert
                message="AI suggestion generation failed"
                description={aiError}
                type="error"
                showIcon
                closable
                onClose={() => setAiStatus('idle')}
              />
            </AlertContainer>
          )}
          <HideFontInsertBtn>
            <Form
              form={clauseForm}
              fields={editFields}
              onValuesChange={handleValuesChange}
              hideBtns
              onFinish={handleFinish}
            />
          </HideFontInsertBtn>
        </div>
      </Container>
    );
  }
);
ClauseGenerator.displayName = 'ClauseGenerator';

export default ClauseGenerator;
