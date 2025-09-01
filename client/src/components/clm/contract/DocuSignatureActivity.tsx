import React from 'react';

import axios from 'axios';

import Loading from '@/components/common/loading/Loading';
import { getDocuSignLogsMetadata } from '@/components/common/metadata/clm/docuSignLogs';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { docGen_uri, useGetClmObjectQuery } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

type Props = {
  documentId: string;
};

const DocuSignatureActivity: React.FC<Props> = ({ documentId }) => {
  const allActivitiesByDocIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.ESign.e_sign_logs}/${documentId}` },
    { skip: !documentId, refetchOnMountOrArgChange: false }
  );

  const handleDownload = async (rowData: any) => {
    const token = getLocalStorage('accessToken');
    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${docGen_uri}/download-agreement/${rowData?.signedDocumentId}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${rowData?.status}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="size-full overflow-y-auto">
      {allActivitiesByDocIdQuery.isFetching && <Loading />}
      <div className="h-[150px]">
        <Table
          table={{
            rowData: allActivitiesByDocIdQuery.data,
            columnDefs: mapTableColumns({
              fields: getDocuSignLogsMetadata({ handleDownload })
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true
          }}
        />
      </div>
    </div>
  );
};

export default DocuSignatureActivity;
