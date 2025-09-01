import { Request, Response } from "express";
import { Prefixes } from "../../constants/app";
import { readAllData, readDataByKey } from "../../middlewares/redis";

export const getProductFGAsscById = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.productId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.productFeatureGroupAssociationByProductId}${id}`
        )
      : await readAllData(
          `${Prefixes.Setup.productFeatureGroupAssociationByProductId}*`
        );

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getFeatureGrpAttrAsscsByFGId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.featureGroupId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.featureGroupAttributeAssociationByFeatureGroupId}${id}`
        )
      : await readAllData(
          `${Prefixes.Setup.featureGroupAttributeAssociationByFeatureGroupId}*`
        );

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getAssociatedProductsByFGId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.featureGroupId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.productFeatureGroupAssociationByFeatureGroupId}${id}`
        )
      : await readAllData(
          `${Prefixes.Setup.productFeatureGroupAssociationByFeatureGroupId}*`
        );

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getFeatureGroupData = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.featureGroup}${id}`)
      : await readAllData(`${Prefixes.Setup.featureGroup}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
