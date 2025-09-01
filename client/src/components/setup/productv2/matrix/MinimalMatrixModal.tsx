import React from 'react';

import { find, isEmpty } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import { Form, FormItemsRenderer, Modal, ModalProps, ScrollSpy, ScrollSpyType } from '@/components/common2';
import { FormItemType } from '@/components/common2/form/type/form.type';
import { MatrixConstants } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllSetupObjectsQuery, useGetSelectOptionsQuery, useUpsertSetupObjectMutation } from '@/redux/actions';
import { IPriceDimension, IPriceListItem } from '@/types/setup';

import { mapFieldsAcrossAllDimensions } from '../../product/stepper/helper';
import { DIMENSIONS, ENTRIES, INFORMATION } from '../constants';
import { getMinimalMatrixMetadata } from '../metadata/minimalMatrix';
import MatrixDimensionTable from './dimension/MatrixDimensionTable';
import MatrixEntriesTable, { MatrixEntriesTableRef } from './dimension/MatrixEntriesTable';

export type MinimalMatrixModalProps = ModalProps & {
  priceListItem: IPriceListItem;
  onRefetch?: () => void;
};
export const MinimalMatrixModal: React.FC<MinimalMatrixModalProps> = ({ priceListItem, onRefetch, ...modalProps }) => {
  const [matrixForm] = Form.useForm();
  const entriesTableRef = React.useRef<MatrixEntriesTableRef>(null);
  // STATES
  const dimensionType = Form.useWatch('dimensionType', matrixForm);
  const vrEligibleField = Form.useWatch('vrEligibleField', matrixForm);

  const [selectedDims, setSelectedDims] = React.useState<IPriceDimension[]>([]);

  // QUERIES
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allAttributesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.attribute });
  const [saveSetupObject, { isLoading: saving }] = useUpsertSetupObjectMutation();

  const fieldsAcrossDimensions = mapFieldsAcrossAllDimensions({
    dimensions: selectedDims,
    allAttributes: allAttributesQuery.data ?? []
  });
  const vrEligibleFieldType = find(fieldsAcrossDimensions, (e) => e?.key === vrEligibleField)?.type;

  // EFFECTS
  React.useEffect(() => {
    matrixForm.setFieldValue('productName', priceListItem.productName);
  }, [matrixForm, priceListItem]);

  // METHODS
  const onSave = async () => {
    if (!entriesTableRef.current) return;
    await matrixForm.validateFields();
    const values = matrixForm.getFieldsValue();
    console.log({ values });

    let payload = {
      ...values,
      isActive: true,
      productId: priceListItem.productId,
      dimensionIds: selectedDims.map((dim) => dim.id),
      priceListItemId: priceListItem.id,
      priceListItemName: priceListItem.name,
      vrEligibleFieldType
    };

    const matrixResponse: any = await saveSetupObject({ pathName: ApiPathNames.Setup.rateMatrix, payload: [payload] });
    const matrixSuccess = dispatchResponseMessage({
      response: matrixResponse,
      entity: 'Rate Matrix',
      name: values.name
    });

    if (!matrixSuccess) return;

    const savedMatrix = matrixResponse.data.data[0];

    const entries = entriesTableRef.current
      .getRowData()
      .map((ele) => ({ ...ele, rateMatrixId: savedMatrix.id, startDate: savedMatrix.startDate }));
    const response: any = await saveSetupObject({
      matrixId: savedMatrix.id,
      pathName: ApiPathNames.Setup.rateMatrixEntry,
      payload: entries
    });
    dispatchResponseMessage({ response, entity: 'Matrix Entries', type: 'save' });
    onRefetch?.();
    modalProps.onCancel?.();
  };

  const sections = [INFORMATION, DIMENSIONS, ENTRIES];
  return (
    <Modal
      open
      {...modalProps}
      title={['Matrix']}
      okButtonProps={{ children: 'Save', onClick: onSave, loading: saving }}
    >
      {(maxHeight: string) => (
        <Form form={matrixForm} style={{ height: maxHeight }}>
          <ScrollSpy type={ScrollSpyType.PROGRESS} fullName sections={sections.map((ele) => ({ id: ele, name: ele }))}>
            {sections.map((sec) => (
              <React.Fragment key={sec}>
                {sec === INFORMATION && (
                  <CollapseBox
                    key={INFORMATION}
                    title={INFORMATION}
                    color="colorPrimary"
                    description="Let’s fill out the basic information of the Product"
                    borderPosition="borderTop"
                  >
                    <FormItemsRenderer items={getMinimalMatrixMetadata()} />
                  </CollapseBox>
                )}
                {sec === DIMENSIONS && (
                  <CollapseBox key={DIMENSIONS} title={DIMENSIONS} color="volcano7" borderPosition="borderTop">
                    <div className="h-[300px] mb-[26px]">
                      <MatrixDimensionTable priceListItem={priceListItem} onSelectionChange={setSelectedDims} />
                    </div>
                    <FormItemsRenderer
                      items={[
                        {
                          name: 'dimensionType',
                          type: FormItemType.PICK_LIST,
                          formItemProps: {
                            options: selectOptionsQuery.data?.[SelectionNames.Matrix.dimension_type_options],
                            optionsKeyField: 'selectValue',
                            optionsNameField: 'displayName',
                            rules: [{ required: true }]
                          }
                        },
                        {
                          name: 'vrEligibleField',
                          type: FormItemType.PICK_LIST,
                          label: 'Volume/Range Field',
                          formItemProps: {
                            options: fieldsAcrossDimensions,
                            optionsKeyField: 'key',
                            optionsNameField: 'value',
                            rules: [{ required: true }]
                          },
                          hideFromForm: !(
                            dimensionType &&
                            [MatrixConstants.dimension.discreteRange, MatrixConstants.dimension.range].includes(
                              dimensionType.toLowerCase()
                            )
                          )
                        }
                      ]}
                    />
                  </CollapseBox>
                )}
                {sec === ENTRIES && (
                  <CollapseBox
                    key={ENTRIES}
                    title={ENTRIES}
                    color="green7"
                    description="Select dimensions to create entries"
                    borderPosition="borderTop"
                    disabled={isEmpty(selectedDims)}
                  >
                    <div className="h-[400px] ">
                      <MatrixEntriesTable
                        ref={entriesTableRef}
                        dimensions={selectedDims}
                        priceListItem={priceListItem}
                        vrEligibleFieldValue={vrEligibleField}
                        vrEligibleFieldType={vrEligibleFieldType}
                      />
                    </div>
                  </CollapseBox>
                )}
              </React.Fragment>
            ))}
          </ScrollSpy>
        </Form>
      )}
    </Modal>
  );
};
