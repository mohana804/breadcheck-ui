import { ProductType } from '@/types/setup/product';

class LineItem {
  constructor(row, childItems) {
    this.childItems = childItems;
    Object.assign(this, row);
  }

  isBundle() {
    return this.lineType.toLowerCase() === ProductType.Bundle.toLowerCase();
  }

  isFeatureX() {
    return this.lineType.toLowerCase() === ProductType.Feature.toLowerCase();
  }

  isDynamicBundle() {
    return this.lineType.toLowerCase() === ProductType.CustomerBundle.toLowerCase();
  }

  hasChild() {
    return this.isBundle() || this.getLineType() === ProductType.FeatureGroup;
  }

  hasAttrs() {
    //!isEmpty(this.attributeGroupMaps) && !isEmpty(JSON.parse(this.attributeGroupMaps))
    return this.hasattributes;
  }

  setProductOptionIds(optionProductIds) {
    this.optionIds = optionProductIds;
  }

  setLineAction(action) {
    this.lineAction = action;
  }

  getLineType() {
    return this.lineType.toLowerCase();
  }

  getProductOptionIds() {
    return this.optionIds;
  }

  getAssocAGS() {
    return this.attributeGroupMap;
  }

  getAllChildItems() {
    return this.childItems;
  }
}

export default LineItem;
