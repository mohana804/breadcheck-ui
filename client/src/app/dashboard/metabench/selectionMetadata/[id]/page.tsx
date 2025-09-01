'use client';
import React, { useEffect, useState } from 'react';

import { each } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getSelectionMetadata } from '@/components/common/metadata/metabench/selectionMetadata';
import ScrollSpy from '@/components/common/ScrollSpy';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { ISelectionMetadata } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';

const Detail: React.FC<{ params: Params }> = ({ params }) => {
  const { id } = params;
  const router = useRouter();

  const [objectDetail, setObjectDetail] = useState<ISelectionMetadata>();
  const [openEditModal, setOpenEditModal] = useState(false);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (id && selectOptionsQuery.data) {
      each(selectOptionsQuery.data, (items) => {
        const found = items.find((item) => item.id === id);
        if (found) setObjectDetail(found);
      });
    }
  }, [id, selectOptionsQuery]);

  const handleBack = () => router.push(`/dashboard/metabench/selectionMetadata`);

  return (
    <MetabenchLayout
      headingProps={{
        title: objectDetail?.displayName || 'N/A',
        onBack: handleBack,
        entityName: EntityNames.Metabench.selectionMetadata,
        breadcrumb: [
          { title: 'Selection Metadata', href: '/dashboard/metabench/selectionMetadata' },
          { title: objectDetail?.displayName }
        ],
        iconButtons: (common) => [common.onEdit(() => setOpenEditModal(true))]
      }}
      error={selectOptionsQuery.error}
      pathName={ApiPathNames.Metabench.currency}
      getAllPathName={ApiPathNames.Metabench.currency_all}
      onReload={selectOptionsQuery.refetch}
      modalState={
        openEditModal
          ? { data: objectDetail, mode: Mode.Edit, entity: MetabenchRenderType.SelectionMetadata }
          : undefined
      }
      onCloseModal={() => setOpenEditModal(false)}
    >
      <div className="h-full">
        <ScrollSpy sections={['Detail']} titles={['Details']}>
          {[
            <DetailRenderer
              key="object-detail-renderer"
              items={getSelectionMetadata({})}
              numCols={3}
              objectDetail={objectDetail}
              selectionMap={selectOptionsQuery.data}
            />
          ]}
        </ScrollSpy>
      </div>
    </MetabenchLayout>
  );
};

export default Detail;
