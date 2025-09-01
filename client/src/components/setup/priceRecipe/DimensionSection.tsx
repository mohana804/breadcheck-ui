import React, { useEffect } from 'react';

import { Flex, Form, FormInstance, theme } from 'antd';
import { each, find, isEmpty } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getDimensionSectionMetadata } from '@/components/common/metadata/setup';
import Empty from '@/components/custom/Empty';
import { useGetSelectOptionsQuery, useGetTLDataByQuoteIdQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';

type Props = {
  editedData?: any;
  form: FormInstance;
  quoteId: string | undefined;
};
const DimensionSection: React.FC<Props> = ({ editedData, form, quoteId }) => {
  const currentDimensionSection = Form.useWatch('dimensions', form);
  const currentPriceType = Form.useWatch('priceType', form);

  const tlDataByQuoteIdQuery = useGetTLDataByQuoteIdQuery(
    { quoteId },
    { skip: !quoteId, refetchOnMountOrArgChange: true }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (tlDataByQuoteIdQuery.data?.data) {
      const formdata: any[] = [];
      each(tlDataByQuoteIdQuery.data?.data, (tl: IMDTimeLocationAssociation) => {
        const foundDim = find(
          editedData?.dimensions,
          (dim) => dim.dimensionId === tl.timeandlocation.timePeriodDimension.id
        );
        formdata.push({
          selected: !!foundDim,
          dimensionId: tl.timeandlocation.timePeriodDimension.id,
          dimensionName: tl.timeandlocation.timePeriodDimension.name
          // locations: map(tl.timeandlocation?.locationDimensions, (l) => getLocationName(l)) || []
        });
        // console.log('formdata:: ', formdata);
      });
      form.setFieldValue('dimensions', formdata);
    }
  }, [editedData, form, tlDataByQuoteIdQuery]);
  // console.log('form:: ', form.getFieldValue('dimensions'));

  const { token } = theme.useToken();

  const timeOptions = !tlDataByQuoteIdQuery.data
    ? []
    : tlDataByQuoteIdQuery.data?.data
        ?.filter((tl: IMDTimeLocationAssociation) => !!tl)
        .map((tl: IMDTimeLocationAssociation) => tl.timeandlocation?.timePeriodDimension);

  return (
    <>
      {isEmpty(tlDataByQuoteIdQuery.data?.data) ? (
        <Empty
          description="No Dimesions found. Please add Dimesions first."
          style={{ backgroundColor: token.colorBgContainer }}
        />
      ) : (
        <Form.List name="dimensions">
          {(list) => (
            <div className="rounded-md p-3">
              <Flex vertical gap={8}>
                {list.length > 0 ? (
                  list.map((item) => {
                    const selectedTl: IMDTimeLocationAssociation | undefined = find(
                      tlDataByQuoteIdQuery.data?.data,
                      (tl: IMDTimeLocationAssociation) =>
                        tl.timeandlocation.timePeriodDimension.name ===
                        currentDimensionSection?.[item.name]?.dimensionName
                    );

                    const locationOptions = selectedTl?.timeandlocation.locationDimensions;
                    const fields: IMetadata[] = getDimensionSectionMetadata({
                      currentPriceType,
                      selectionMap: selectOptionsQuery.data,
                      timeDimensionOptions: timeOptions,
                      locationDimensionOptions: locationOptions
                    })
                      .filter((f) => f.isEditable)
                      .map((f) => ({ ...f, name: [item.name, f.name as string] }));
                    // console.log('fields:: ', fields);

                    return (
                      <>
                        <FormItemsRenderer fields={fields} />
                      </>
                    );
                  })
                ) : (
                  <Empty type="colorful" />
                )}
              </Flex>
            </div>
          )}
        </Form.List>
      )}
    </>
  );
};

export default DimensionSection;
