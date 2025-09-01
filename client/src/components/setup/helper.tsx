import { ApiPathNames } from '@/constants/entity';
import { SetupRenderType } from '@/types/setup';

export const setupTypeMapPath: Record<string, { pathName: string; getAllPathName: string }> = {
  [SetupRenderType.Approval]: {
    pathName: ApiPathNames.Setup.approvalProcess,
    getAllPathName: ApiPathNames.Setup.approvalProcess
  },
  [SetupRenderType.Attribute]: {
    pathName: ApiPathNames.Setup.attribute,
    getAllPathName: ApiPathNames.Setup.attribute
  },
  [SetupRenderType.AttributeGroup]: {
    pathName: ApiPathNames.Setup.attributeGroup,
    getAllPathName: ApiPathNames.Setup.groupTemplate_by_type_ag
  },
  [SetupRenderType.FeatureGroup]: {
    pathName: ApiPathNames.Setup.featureGroup,
    getAllPathName: ApiPathNames.Setup.groupTemplate_by_type_fg
  },
  [SetupRenderType.FeatureOffering]: {
    pathName: ApiPathNames.Setup.featureOffering,
    getAllPathName: ApiPathNames.Setup.groupTemplate_by_type_fo
  },
  [SetupRenderType.OptionGroup]: {
    pathName: ApiPathNames.Setup.optionGroup,
    getAllPathName: ApiPathNames.Setup.groupTemplate_by_type_og
  },
  [SetupRenderType.PriceDimension]: {
    pathName: ApiPathNames.Setup.dimension,
    getAllPathName: `${ApiPathNames.Setup.dimension}`
  },
  [SetupRenderType.Category]: {
    pathName: ApiPathNames.Setup.category,
    getAllPathName: ApiPathNames.Setup.category
  },
  [SetupRenderType.PriceRecipe]: {
    pathName: ApiPathNames.Setup.priceRecipe,
    getAllPathName: ApiPathNames.Setup.priceRecipe
  },
  [SetupRenderType.PriceProfile]: {
    pathName: ApiPathNames.Setup.priceProfile,
    getAllPathName: ApiPathNames.Setup.priceProfile
  },
  [SetupRenderType.UnitOfMeasure]: {
    pathName: ApiPathNames.Setup.unitOfMeasure,
    getAllPathName: ApiPathNames.Setup.unitOfMeasure
  },
  [SetupRenderType.UnitOfMeasureConversion]: {
    pathName: ApiPathNames.Setup.unitOfMeasureConversion,
    getAllPathName: ApiPathNames.Setup.unitOfMeasureConversion
  },
  [SetupRenderType.ProductRule]: {
    pathName: ApiPathNames.Setup.productRule,
    getAllPathName: ApiPathNames.Setup.productRule
  },
  [SetupRenderType.RecordType]: {
    pathName: ApiPathNames.Setup.recordType,
    getAllPathName: ApiPathNames.Setup.recordType
  }
};
