export const containerStyle = ({ height = '50vh', width = '100%' }) => {
  return { height: { height }, width: { width } };
};

export const gridStyle = ({ height = '50vh', width = '100%' }) => {
  return { height: { height }, width: { width } };
};

export const columns = [{ field: 'id', rowDrag: true }, { field: 'value2' }];

export const rowClassRules = {
  'blue-row': 'data.color == "Blue"',
  'green-row': 'data.color == "Green"',
  'red-row': 'data.color == "Red"'
};

export const defaultColDef = ({ editable = false, minWidth = 100 }: any) => {
  return {
    editable,
    enableSorting: true,
    // filter: "agTextColumnFilter",
    flex: 1,
    // floatingFilter: true,
    minWidth,
    resizable: true,
    sortable: true
  };
};
