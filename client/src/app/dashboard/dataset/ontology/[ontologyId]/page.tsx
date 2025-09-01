'use client';
import React, { useState } from 'react';

import { EyeOutlined } from '@ant-design/icons';
import { Button, Divider, Modal, Tooltip } from 'antd';
import { isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import DatasetHeaderLayout from '@/components/dataset/DatasetHeaderLayout';
import {
  getOntologyFieldDefinitionMetadata,
  getOntologyMetadata
} from '@/components/dataset/metadata/ontologyMetaData';
import { ApiPathNames } from '@/constants/entity';
import { useGetMetabenchObjByIdQuery } from '@/redux/actions';
import { DatasetFormType, Ontology } from '@/types/dataset/ontology';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const OntologyDetail: React.FC<Props> = ({ params }) => {
  const { ontologyId } = params;
  const router = useRouter();
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [validations, setValidations] = useState<any[]>([]);
  // console.log(validations);

  const ontologyDetailQuery = useGetMetabenchObjByIdQuery(
    { id: ontologyId, pathName: ApiPathNames.Metabench.ontologies },
    { skip: !ontologyId }
  );

  const handleBack = () => router.replace(`/dashboard/dataset/ontology`);

  const handleOntologyAction = (mode: Mode) => {
    setModalState({ mode, data: ontologyDetailQuery.data?.[0] });
  };

  const handleCloseModal = () => setModalState(undefined);

  const getColumns = () => {
    const columns = mapTableColumns({
      fields: getOntologyFieldDefinitionMetadata({})
    });
    columns.push({
      cellRenderer: function (params: any) {
        const validations = params?.data?.validations;
        if (!isEmpty(validations)) {
          return (
            <Tooltip color="black" title="View">
              <Button
                shape="circle"
                icon={<EyeOutlined />}
                type="primary"
                onClick={() => setValidations(validations)}
              ></Button>
            </Tooltip>
          );
        } else {
          return '';
        }
      },
      headerName: 'Validations'
    });
    return columns;
  };

  return (
    <>
      <DatasetHeaderLayout
        headingProps={{
          title: ontologyDetailQuery.data?.[0]?.name,
          onBack: handleBack,
          entityName: DatasetFormType.Ontology,
          breadcrumb: [
            { title: Ontology.List, href: `/dashboard/dataset/ontology` },
            { title: ontologyDetailQuery?.data?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleOntologyAction(Mode.Edit)),
            common.onDelete(() => handleOntologyAction(Mode.Delete))
          ]
        }}
        error={ontologyDetailQuery.error}
        onReload={ontologyDetailQuery.refetch}
        modalState={modalState ? { ...modalState, entity: DatasetFormType.Ontology } : undefined}
        onCloseModal={handleCloseModal}
      >
        <DetailRenderer
          items={getOntologyMetadata()}
          numCols={3}
          objectDetail={ontologyDetailQuery?.data}
          selectionMap={{}}
        />
        {!isEmpty(ontologyDetailQuery?.data?.fieldDefinitions) && (
          <Table
            table={{
              columnDefs: getColumns(),
              rowData: ontologyDetailQuery?.data?.fieldDefinitions
            }}
          />
        )}
      </DatasetHeaderLayout>
      {!isEmpty(validations) && (
        <Modal
          open
          title={generateModalTitle(['Field Validation Rule', 'View'])}
          onCancel={() => setValidations([])}
          footer={null}
          width={980}
        >
          <>
            <Title>Primary Validations</Title>
            <Table
              table={{
                columnDefs: [
                  { field: 'type' },
                  { field: 'operator' },
                  { field: 'value' },
                  { field: 'valueRef' },
                  { field: 'errorMessage' }
                ],
                rowData: validations
              }}
            />
            <Divider />
            {!isEmpty(validations?.[0]?.propertyTypeValidations)}
            <Title>Secondary Validations</Title>
            <Table
              table={{
                columnDefs: [
                  { field: 'status' },
                  { field: 'excelColumn' },
                  { field: 'comparisonOperator' },
                  { field: 'validationValue' },
                  { field: 'validationAction' },
                  { field: 'errorMessage' }
                ],
                rowData: validations?.[0]?.propertyTypeValidations
              }}
            />
          </>
        </Modal>
      )}
      {ontologyDetailQuery.isLoading && <Loading />}
    </>
  );
};

export default OntologyDetail;
