import find from 'lodash-es/find';

let productsByPLI;
export const setProductsByPL = (products) => {
  productsByPLI = products;
};

export const getPLIByProductId = (pl, productId) => {
  return find(productsByPLI?.[pl]?.allProducts, (product) => product.id === productId)?.child?.[0]?.data;
};
