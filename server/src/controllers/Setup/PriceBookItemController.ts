import { Request, Response } from "express";
import { readAllData, readDataByKey } from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getPriceBook = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.priceBook}${id}`)
      : await readAllData(`${Prefixes.Setup.priceBook}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getCalculatePBIPrice = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.priceBookItemId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.calculatePrice}${id}`)
      : await readAllData(`${Prefixes.Setup.calculatePrice}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductBundleForKit = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.productId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.getProductBundleForKit}${id}`)
      : await readAllData(`${Prefixes.Setup.getProductBundleForKit}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getPriceBookItemsByPriceBookId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.priceBookId;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.getPriceBookItemByPriceBookId}${id}`
        )
      : await readAllData(`${Prefixes.Setup.getPriceBookItemByPriceBookId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
