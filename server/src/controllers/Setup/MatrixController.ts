import { Request, Response } from "express";
import { Prefixes } from "../../constants/app";
import { readAllData, readDataByKey } from "../../middlewares/redis";

export const getRateMatrixByPriceListItemId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.priceListItemId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.rateMatrixByPriceListItemId}${id}`
        )
      : await readAllData(`${Prefixes.Setup.rateMatrixByPriceListItemId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getRateMatrixEntryByMatrixId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.rateMatrixId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.getRateMatrixEntryByMatrixId}${id}`
        )
      : await readAllData(`${Prefixes.Setup.getRateMatrixEntryByMatrixId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getDimensions = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.dimensionId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.dimension}${id}`)
      : await readAllData(`${Prefixes.Setup.dimension}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getDimensionsByPLItemId = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.priceListItemId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.dimensionsByPriceListItemId}${id}`
        )
      : await readAllData(`${Prefixes.Setup.dimensionsByPriceListItemId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
