import React from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form, FormInstance, theme, Tooltip } from 'antd';
import { find } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getGetSectionMetadata } from '@/components/common/metadata/setup';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import {
  useGetAllCpqObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery,
  useGetTLDataByQuoteIdQuery
} from '@/redux/actions';
import { IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';

type Props = {
  form: FormInstance;
  quoteId: string | undefined;
};
const GetSection: React.FC<Props> = ({ form, quoteId }) => {
  const currentGetSection = Form.useWatch('getSection', form);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const tlDataByQuoteIdQuery = useGetTLDataByQuoteIdQuery({ quoteId }, { skip: !quoteId });
  const allLocationDimensionQuery = useGetAllCpqObjectsQuery({ pathName: ApiPathNames.Cpq.dimension_location });
  const allTimePeriodDimmensionQuery = useGetAllCpqObjectsQuery({ pathName: ApiPathNames.Cpq.dimension_time_period });

  const { token } = theme.useToken();

  const timeOptions = !tlDataByQuoteIdQuery.data
    ? []
    : tlDataByQuoteIdQuery.data?.data
        ?.filter((tl: IMDTimeLocationAssociation) => !!tl)
        .map((tl: IMDTimeLocationAssociation) => tl.timeandlocation?.timePeriodDimension);

  return (
    <Form.List name="getSection">
      {(list, { add, remove }) => (
        <div style={{ backgroundColor: token.colorBgContainer }} className="rounded-md p-3">
          <Title className="mb-2">Get Section</Title>
          <Flex vertical gap={8}>
            {list.length > 0 ? (
              list.map((item) => {
                const selectedTl: IMDTimeLocationAssociation | undefined = find(
                  tlDataByQuoteIdQuery.data?.data,
                  (tl: IMDTimeLocationAssociation) =>
                    tl.timeandlocation.timePeriodDimension.name === currentGetSection?.[item.name]?.timeDimensionName
                );
                const locationOptions = selectedTl?.timeandlocation.locationDimensions;

                return (
                  <CollapseBox
                    key={Math.random()}
                    title={`Section ${item.name + 1}`}
                    showOnLeft={true}
                    defaultValue={true}
                    icon={
                      <Tooltip title="Delete">
                        <Button
                          shape="circle"
                          type="text"
                          icon={<DeleteOutlined />}
                          onClick={(event) => {
                            event.stopPropagation();
                            remove(item.name);
                          }}
                        />
                      </Tooltip>
                    }
                  >
                    <FormItemsRenderer
                      fields={getGetSectionMetadata({
                        selectionMap: selectOptionsQuery.data,
                        productOptions: allProductsQuery.data,
                        timeDimensionOptions: quoteId ? timeOptions : allTimePeriodDimmensionQuery.data?.data,
                        locationDimensionOptions: quoteId ? locationOptions : allLocationDimensionQuery.data?.data
                      })
                        .filter((f) => f.isEditable)
                        .map((f) => ({ ...f, name: [item.name, f.name] }))}
                    />
                  </CollapseBox>
                );
              })
            ) : (
              <Empty type="colorful" />
            )}
          </Flex>

          <Button disabled icon={<PlusCircleOutlined />} type="primary" onClick={() => add()} className="w-full mt-2">
            Add Section
          </Button>
        </div>
      )}
    </Form.List>
  );
};

export default GetSection;
