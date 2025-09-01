import React, { useEffect, useState } from 'react';

import { Carousel, Tooltip, Typography } from 'antd';
import { camelCase, each, keys } from 'lodash';
import { FaCircle } from 'react-icons/fa';
import { GiCircleCage, GiCircleForest, GiMeepleCircle } from 'react-icons/gi';
import { LuCircleDollarSign, LuCircleEllipsis } from 'react-icons/lu';
import styled from 'styled-components';

import { ApiPathNames } from '@/constants/entity';
import { useGetClmObjectQuery } from '@/redux/actions';

const { Text } = Typography;

type Props = {};

const CarouselStyled = styled(Carousel)`
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  background: ${(props) => props.theme.antd.colorPrimaryBg};

  .slick-track {
    display: flex;
    gap: 16px;
  }

  .slick-arrow {
    width: 40px;
    height: 100%;
    color: ${(props) => props.theme.antd.colorPrimary};
    backdrop-filter: blur(5px);
    background-color: #0000000a;
  }

  .slick-arrow::after {
    top: 50%;
    left: 12px;
    border-inline-width: 3px 0;
    border-block-width: 3px 0;
  }
`;

const OverviewItemStyled = styled('div')`
  display: flex;
  width: 260px;
  padding: 16px;
  align-items: center;
  gap: 16px;
  border-radius: 8px;
  border: ${(props) => props.theme.antd.colorBorderBotChat};
  background: ${(props) => props.theme.antd.colorBackgroundBotChat};
  box-shadow: ${(props) => props.theme.antd.colorBoxShadowChat};
`;

const TextStyled = styled('p')`
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  color: ${(props) => props.theme.antd.colorTextDescription};
`;

const Overview: React.FC<Props> = () => {
  const [typeCounts, setTypeCounts] = useState<any[]>([]);

  const countsByTypeQuery = useGetClmObjectQuery({ pathName: ApiPathNames.Clm.contracts_count_byContractType });

  useEffect(() => {
    if (countsByTypeQuery?.isSuccess) {
      const items: any[] = [];
      const colors = ['#6161FF', '#FA8C16', '#FF3D57', '#722ED1', '#52C41A'];
      const icons = [
        <GiCircleCage key={1} />,
        <GiCircleForest key={2} />,
        <GiMeepleCircle key={3} />,
        <LuCircleDollarSign key={4} />,
        <LuCircleEllipsis key={5} />
      ];
      const typeKeys = keys(countsByTypeQuery?.data);
      each(typeKeys, (k, index) => {
        items.push({
          color: index > 4 ? colors[index - 5] : colors[index],
          contracts: `${countsByTypeQuery?.data?.[k]} Contracts`,
          icon: index > 4 ? icons[index - 5] : icons[index],
          id: camelCase(k),
          text: k
        });
      });
      setTypeCounts(items);
    }
  }, [countsByTypeQuery]);
  // console.log({typeCounts});

  return (
    <CarouselStyled arrows={true} slidesToShow={4} slidesToScroll={1} infinite={false}>
      {typeCounts.map((item) => (
        <OverviewItemStyled key={item.id}>
          <Tooltip title={item.text}>
            <div className="flex gap-3 h-[28px] items-center">
              <FaCircle color={item.color} />
              <Text ellipsis>{item.text}</Text>
              <div className="text-[20px]">{item.icon}</div>
            </div>
            <TextStyled>{item.contracts}</TextStyled>
          </Tooltip>
        </OverviewItemStyled>
      ))}
    </CarouselStyled>
  );
};

export default Overview;
