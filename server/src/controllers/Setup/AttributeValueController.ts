import { Request, Response } from "express";
import { Prefixes } from "../../constants/app";
import { readAllData, readDataByKey } from "../../middlewares/redis";

export const getAttributeValueByAttributeId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.attributeId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.attributeValueByAttributeId}${id}`
        )
      : await readAllData(`${Prefixes.Setup.attributeValueByAttributeId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getAttributeValueByProductId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.productId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.attributeValueByProductId}${id}`)
      : await readAllData(`${Prefixes.Setup.attributeValueByProductId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getAttributesByGroupId = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.attributeGroupId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.getByAttributeGroupId}${id}`)
      : await readAllData(`${Prefixes.Setup.getByAttributeGroupId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
