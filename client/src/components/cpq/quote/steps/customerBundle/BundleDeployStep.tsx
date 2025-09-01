import React, { useEffect } from 'react';

import { Form as AntForm, Col, Row } from 'antd';
import { flatMap, map } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import Loading from '@/components/common/loading/Loading';
import StepButtons from '@/components/common/StepButtons';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  usePostSetupObjectMutation
  // useUpsertSetupObjectMutation
} from '@/redux/actions';
import { ICatalog } from '@/types/catalog';

import { EditedBundle } from '../../modal/CustomerBundleModal';

type Props = {
  catalog: ICatalog;
  editedBundle?: EditedBundle;
  onCancel: () => any;
  onNextStep: () => any;
  onBackStep: () => any;
};

const BundleDeployStep: React.FC<Props> = ({ catalog, editedBundle, onCancel, onNextStep, onBackStep }) => {
  // const dispatch = useAppDispatch();
  const [form] = AntForm.useForm();

  useEffect(() => {
    form.setFieldValue('publishCustomer', true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const [upsertOG, { isLoading: upsertingOG }] = useUpsertSetupObjectMutation();
  // const [upsertProdBundle, { isLoading: upsertingProdBundle }] = useUpsertProductBundleMutation();
  const [upsertOGTemplate, { isLoading: upsertingOGTemplate }] = usePostSetupObjectMutation();
  const [upsertOGAndOptions, { isLoading: upsertingOGAndOptions }] = usePostSetupObjectMutation();
  const [upsertGroupAssoc, { isLoading: upsertingGroupAssoc }] = usePostSetupObjectMutation();

  // console.log({editedBundle});
  // console.log({catalog});
  const handleFinish = async () => {
    if (editedBundle && catalog) {
      const OGTemplateResponse: any = await upsertOGTemplate({
        pathName: ApiPathNames.Setup.groupTemplate,
        payload: [
          {
            type: 'OptionGroup',
            name:
              editedBundle.optionGroupName || editedBundle.optionGroup?.name || `CB_OG_${editedBundle.product?.name}`
          }
        ]
      });
      const isOGSuccess = dispatchResponseMessage({
        response: OGTemplateResponse,
        type: 'save',
        name: editedBundle.product?.name,
        entity: 'Option Group'
      });

      if (isOGSuccess) {
        const associationResponse: any = await upsertOGAndOptions({
          pathName: ApiPathNames.Setup.optionGroup,
          payload: {
            groupTemplateId: OGTemplateResponse?.data?.[0]?.id,
            optionId: flatMap(editedBundle.options, (op) => [op.product.id, ...map(op.options, (c) => c.product.id)]),
            defaultOptionId: []
          }
        });
        const isAssociationSuccess = dispatchResponseMessage({
          response: associationResponse,
          type: 'save',
          name: editedBundle.product?.name,
          entity: 'Option Group-Options'
        });

        if (isAssociationSuccess) {
          const associationResp: any = await upsertGroupAssoc({
            pathName: ApiPathNames.Setup.groupAssociation,
            payload: [
              {
                parentId: editedBundle.product?.templates?.[0].id,
                childId: OGTemplateResponse?.data?.[0]?.id,
                parentObject: 'CustomerBundle',
                childObject: 'OptionGroup'
              }
            ]
          });
          const success = dispatchResponseMessage({
            response: associationResp,
            type: 'save',
            name: editedBundle.product?.name,
            entity: 'CFE'
          });
          if (success) onNextStep();
        }
      }

      // const optionGroupPayload = {
      //   ...editedBundle.optionGroup,
      //   name: editedBundle.optionGroupName || editedBundle.optionGroup?.name || `CB_OG_${editedBundle.product?.name}`,
      //   options: flatMap(editedBundle.options, (op) => [op.product, ...map(op.options, (c) => c.product)]),
      //   type: 'OptionGroup'
      // };

      // const ogResponse: any = await upsertOG({
      //   getByIdPathName: `${ApiPathNames.Setup.optionGroup}/${editedBundle.optionGroup?.id}`,
      //   getAllPathName: ApiPathNames.Setup.groupTemplate_by_type_og,
      //   pathName: ApiPathNames.Setup.optionGroup,
      //   payload: optionGroupPayload
      // });

      // if (associationResponse.data && OGTemplateResponse.data) {
      //   const bundleResponse = await upsertProdBundle({
      //     model: null,
      //     payload: {
      //       id: editedBundle.product?.id,
      //       hasattributes: editedBundle.product?.hasattributes,
      //       optionGroups: [OGTemplateResponse.data?.[0]]
      //     }
      //   });

      //   const success = dispatchResponseMessage({
      //     response: bundleResponse,
      //     type: 'save',
      //     name: editedBundle.product?.name,
      //     entity: 'CFE'
      //   });
      //   if (success) onNextStep();
      //   else
      //     dispatchResponseMessage({
      //       response: '',
      //       entity: 'Product Bundle',
      //       messageType: 'error',
      //       name: '',
      //       errorMessage: <>Upsert Product Bundle failed!!!</>
      //     });
      // } else {
      //   dispatchResponseMessage({
      //     response: '',
      //     entity: 'Product Bundle',
      //     messageType: 'error',
      //     name: '',
      //     errorMessage: <>Upsert Option Group failed!!!</>
      //   });
      // }
    }
  };

  return (
    <>
      <div className="mb-3">
        {(upsertingOGAndOptions || upsertingOGTemplate || upsertingGroupAssoc) && <Loading />}
        <Title className="mb-3">Deploy</Title>
        <AntForm form={form} layout="horizontal" onFinish={handleFinish}>
          <Row gutter={[16, 12]} className="w-[700px]">
            <Col span={24}>
              <GenericFormItem
                field={{
                  name: 'publishCustomer',
                  type: FieldDataTypes.checkbox,
                  isDisabled: true,
                  label: 'Publish to Account',
                  isEditable: true,
                  isViewable: true
                }}
              />
            </Col>
            {/* <Col span={24}>
              <GenericFormItem
                field={{
                  name: 'publishCatalog',
                  type: FieldDataTypes.checkbox,
                  label: 'Publish to Catalog',
                  isEditable: true,
                  isViewable: true
                }}
              />
            </Col> */}
          </Row>
        </AntForm>
      </div>
      <StepButtons
        loading={upsertingOGAndOptions || upsertingOGTemplate || upsertingGroupAssoc}
        nextText="Save"
        onBack={onBackStep}
        onNext={form.submit}
        onCancel={onCancel}
      />
    </>
  );
};

export default BundleDeployStep;
