import { Col, Row } from 'antd';
import styled from 'styled-components';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { FieldDataTypes } from '@/constants/app';

const StyledFormDiv = styled.div`
  background: #efefff;
  padding: 0.5rem;
  input {
    font-size: 11px;
  }
`;

const CFEForm = ({ node }: any) => {
  // console.log(node);

  // useEffect(() => {
  //   const setterData = {
  //     cfeName: `${node.data?.productdescription_s}-CFE`,
  //     productCode: `${node.data?.productid_s}-CFE`
  //   };
  //   detailForm.setFieldsValue(setterData);
  //   node.setData({
  //     ...node.data,
  //     ...setterData
  //   });
  // }, [detailForm, node]);

  return (
    <StyledFormDiv>
      <Row>
        <Col span={7}>
          <GenericFormItem
            field={{
              cellClass: 'cell',
              name: [node.data?.productid_s, 'productName'],
              type: FieldDataTypes.input,
              hide: false,
              isEditable: true,
              isViewable: true,
              label: 'CFE Name'
            }}
          />
        </Col>
        <Col span={7} offset={1}>
          <GenericFormItem
            field={{
              cellClass: 'cell',
              name: [node.data?.productid_s, 'productCode'],
              type: FieldDataTypes.input,
              hide: false,
              isEditable: true,
              isViewable: true,
              label: 'Product Code'
            }}
          />
        </Col>
        <Col span={7} offset={1}>
          <GenericFormItem
            field={{
              cellClass: 'cell',
              name: [node.data?.productid_s, 'clp'],
              type: FieldDataTypes.inputNumber,
              hide: false,
              isEditable: true,
              isViewable: true,
              label: 'CLP'
            }}
          />
        </Col>
      </Row>
    </StyledFormDiv>
  );
};

export default CFEForm;
