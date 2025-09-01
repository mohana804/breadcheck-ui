export const restructureTree = (nodes, filter, parent) =>
  nodes?.reduce((acc, node) => {
    const children = restructureTree(node.child, filter, node);
    const title = node?.data?.name;
    return acc.concat(filter(node) ? { ...node, children, title, parent } : children);
  }, []);

export const getRestructuredTree = (data, dataType) => {
  return restructureTree(data, (node) => dataType === node.type);
};
