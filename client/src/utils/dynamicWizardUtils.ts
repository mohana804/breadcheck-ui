import { CustomFieldMetadata } from '@/components/common/metadata/dynamic/wizard';

export const updateWizardSteps = (
  updatedSteps: any[],
  setEditedData: Function,
  updateData: Function,
  editedData: any
) => {
  setEditedData((prev: any) => ({
    ...prev,
    steps: updatedSteps
  }));

  updateData((draft: any) => {
    if (!draft || !draft.rows) return;
    const row = draft.rows.find((r: any) => r.id === editedData?.rowId);
    if (row) {
      const canvas = row.canvases.find((c: any) => c.id === editedData?.canvasId);
      if (canvas) {
        canvas.fields = canvas.fields.map((field: any) => {
          if (field.id === editedData?.id) {
            return { ...field, steps: updatedSteps };
          }
          return field;
        });
      }
    }
  });
};

export const updateStepTitle = (
  value: string,
  stepIndex: number,
  editedData: any,
  setEditedData: Function,
  updateData: Function
) => {
  const updatedSteps = editedData.steps.map((step: any, idx: number) =>
    idx === stepIndex ? { ...step, title: value } : step
  );

  updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
};

export const updateFieldLabel = (
  value: string,
  stepIndex: number,
  fieldIndex: number,
  editedData: any,
  setEditedData: Function,
  updateData: Function
) => {
  const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
    if (sIdx === stepIndex) {
      return {
        ...step,
        fields: step.fields.map((field: any, fIdx: number) => {
          if (fIdx === fieldIndex) {
            return {
              ...field,
              label: value
            };
          }
          return field;
        })
      };
    }
    return step;
  });

  updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
};

export const updateFieldName = (
  value: string,
  stepIndex: number,
  fieldIndex: number,
  editedData: any,
  setEditedData: Function,
  updateData: Function
) => {
  const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
    if (sIdx === stepIndex) {
      return {
        ...step,
        fields: step.fields.map((field: any, fIdx: number) => {
          if (fIdx === fieldIndex) {
            return {
              ...field,
              name: value
            };
          }
          return field;
        })
      };
    }
    return step;
  });

  updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
};

export const updateFieldType = (
  value: string,
  stepIndex: number,
  fieldIndex: number,
  editedData: any,
  setEditedData: Function,
  updateData: Function
) => {
  const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
    if (sIdx === stepIndex) {
      return {
        ...step,
        fields: step.fields.map((field: any, fIdx: number) => {
          if (fIdx === fieldIndex) {
            return {
              ...field,
              type: value
            };
          }
          return field;
        })
      };
    }
    return step;
  });

  updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
};

export const updateFieldRequired = (
  value: boolean,
  stepIndex: number,
  fieldIndex: number,
  editedData: any,
  setEditedData: Function,
  updateData: Function
) => {
  const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
    if (sIdx === stepIndex) {
      return {
        ...step,
        fields: step.fields.map((field: any, fIdx: number) => {
          if (fIdx === fieldIndex) {
            const rules = value ? [{ required: true, message: `Please enter ${field.label || ''}` }] : [];
            return {
              ...field,
              rules
            };
          }
          return field;
        })
      };
    }
    return step;
  });

  updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
};

export const updateFieldSpan = (
  value: number,
  stepIndex: number,
  fieldIndex: number,
  editedData: any,
  setEditedData: Function,
  updateData: Function
) => {
  const updatedSteps = editedData.steps.map((step: any, sIdx: number) => {
    if (sIdx === stepIndex) {
      return {
        ...step,
        fields: step.fields.map((field: any, fIdx: number) => {
          if (fIdx === fieldIndex) {
            return {
              ...field,
              span: value
            };
          }
          return field;
        })
      };
    }
    return step;
  });

  updateWizardSteps(updatedSteps, setEditedData, updateData, editedData);
};

export const createWizardField = (fieldType = 'input'): CustomFieldMetadata => {
  return {
    id: `field_${Date.now()}`,
    name: `field_${Date.now()}`,
    type: fieldType,
    label: 'New Field',
    isEditable: true,
    isViewable: true,
    span: 24,
    editable: true,
    hide: false,
    cellClass: 'cell',
    rules: []
  };
};
