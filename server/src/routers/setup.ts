import { Router } from "express";
export let setupRouters = Router();

import {
  getProducts,
  getAttributeGroups,
  getProductBundles,
  getProductCodes,
  getProductFamilies,
  getProductGroups,
  getProductOptionGrps,
  getFeatureZProductsByCurrencyId,
  getPriceListItems,
  getRateCardByPriceListItemId,
  getAllTags,
  getAttributes,
  getPriceList,
  getCategory,
  getAttributeValueByAttributeId,
  getAttributeValueByProductId,
  getAttributesByGroupId,
  getAllLevelsCategories,
  getAllProductCategoryAsscs,
  getProductsByCategoryId,
  getApprovalProcessBytargetObject,
  getApprovalRequestTransactionByTargetObject,
  getApprovalStepsByProcessId,
  getApprovalRequestTransaction,
  getProductFGAsscById,
  getFeatureGrpAttrAsscsByFGId,
  getAssociatedProductsByFGId,
  getRateMatrixByPriceListItemId,
  getRateMatrixEntryByMatrixId,
  getDimensionsByPLItemId,
  getCalculatePBIPrice,
  getProductBundleForKit,
  getPriceBookItemsByPriceBookId,
  getFeatureGroupData,
  getPriceBook,
  getDimensions,
  getPriceProfile,
  getPriceRecipe,
  getApprovalProcess,
} from "../controllers/Setup";
import { getPriceProfileDiagrams } from "../controllers/Setup/PriceProfileController";

setupRouters.get("/product/getAll", getProducts);
setupRouters.get("/product", getProducts);

setupRouters.get("/attributeGroup/all", getAttributeGroups);
setupRouters.get("/attributeGroup", getAttributeGroups);

setupRouters.get("/productBundle/all", getProductBundles);
setupRouters.get("/productBundles", getProductBundles);

setupRouters.get("/allProductCodes", getProductCodes);
setupRouters.get("/productCodes", getProductCodes);

setupRouters.get("/productFamily/all", getProductFamilies);
setupRouters.get("/productFamilies", getProductFamilies);

setupRouters.get("/productGroup/all", getProductGroups);
setupRouters.get("/productGroups", getProductGroups);

setupRouters.get("/productOptionGroup/all", getProductOptionGrps);
setupRouters.get("/productOptionGroup", getProductOptionGrps);

setupRouters.get("/priceListItem/all", getPriceListItems);
setupRouters.get("/priceListItems", getPriceListItems);

setupRouters.get("/featurezByPL", getFeatureZProductsByCurrencyId);

setupRouters.get("/ratecards/byPriceListItemId", getRateCardByPriceListItemId);

setupRouters.get("/tag/all", getAllTags);

setupRouters.get("/attribute/all", getAttributes);
setupRouters.get("/attribute", getAttributes);

setupRouters.get(
  "/attributeValueByAttributeId",
  getAttributeValueByAttributeId
);
setupRouters.get("/attributeValueByProductId", getAttributeValueByProductId);

setupRouters.get(
  "/getbyattributegroupid?attributeGroupId",
  getAttributesByGroupId
);

setupRouters.get("/category/all", getCategory);
setupRouters.get("/searchByCategory", getCategory);
setupRouters.get("/categoryByLevel", getAllLevelsCategories);
setupRouters.get("/getProductsByCategoryId", getProductsByCategoryId);
setupRouters.get("/getProductCategoryAssc", getAllProductCategoryAsscs);

setupRouters.get("/approvalProcess/all", getApprovalProcess);
setupRouters.get("/approvalProcess", getApprovalProcess);
setupRouters.get(
  "/approvalProcessBytargetObject",
  getApprovalProcessBytargetObject
);
setupRouters.get(
  "/approvalRequestTransactionByTargetObject",
  getApprovalRequestTransactionByTargetObject
);
setupRouters.get("/approvalStepsByProcessId", getApprovalStepsByProcessId);
setupRouters.get(
  "/getApprovalRequestTransaction",
  getApprovalRequestTransaction
);

setupRouters.get(
  "/productFeatureGroupAssociationByProductId",
  getProductFGAsscById
);
setupRouters.get(
  "/featureGroupAttributeAssociationByFeatureGroupId",
  getFeatureGrpAttrAsscsByFGId
);
setupRouters.get(
  "/productFeatureGroupAssociationByFeatureGroupId",
  getAssociatedProductsByFGId
);
setupRouters.get("/featureGroup/all", getFeatureGroupData);
setupRouters.get("/featureGroup", getFeatureGroupData);

setupRouters.get(
  "/rateMatrixByPriceListItemId",
  getRateMatrixByPriceListItemId
);
setupRouters.get(
  "/getRateMatrixEntryByMatrixId",
  getRateMatrixEntryByMatrixId
);

setupRouters.get("/dimension/all", getDimensions);
setupRouters.get("/dimension", getDimensions);
setupRouters.get("/dimensionsByPriceListItemId", getDimensionsByPLItemId);

setupRouters.get("/priceBook/all", getPriceBook);
setupRouters.get("/priceBook", getPriceBook);
setupRouters.get("/calculatePrice?priceBookItemId", getCalculatePBIPrice);
setupRouters.get("/getProductBundleForKit", getProductBundleForKit);
setupRouters.get(
  "/getPriceBookItemByPriceBookId",
  getPriceBookItemsByPriceBookId
);

setupRouters.get("/priceProfile/all", getPriceProfile);
setupRouters.get("/priceProfile", getPriceProfile);
setupRouters.get("/price-profile-diagrams/profileId/:profileId", getPriceProfileDiagrams);

setupRouters.get("/priceRecipe/all", getPriceRecipe);
setupRouters.get("/priceRecipe", getPriceRecipe);

export default setupRouters;
