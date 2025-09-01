import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';

const SignatoriesCard = () => {
  return (
    <div style={{ height: 'calc(100% - 58px)' }}>
      <Table
        loading={false}
        style={{ height: '500px', overflow: 'auto' }}
        table={{
          rowData: [],
          columnDefs: mapTableColumns({
            fields: []
          })
        }}
      />
    </div>
  );
};

export default SignatoriesCard;
