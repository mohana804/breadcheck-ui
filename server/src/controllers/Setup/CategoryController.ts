import { Request, Response } from "express";
import { readAllData, readDataByKey } from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getCategory = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.categoryId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.category}${id}`)
      : await readAllData(`${Prefixes.Setup.category}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getAllLevelsCategories = async (req: Request, res: Response) => {
  try {
    const level = req?.query?.level;
    const data = level
      ? await readDataByKey(`${Prefixes.Setup.categoryByLevel}${level}`)
      : await readAllData(`${Prefixes.Setup.categoryByLevel}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductsByCategoryId = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.categoryId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.getProductsByCategoryId}${id}`)
      : await readAllData(`${Prefixes.Setup.getProductsByCategoryId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getAllProductCategoryAsscs = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await readAllData(`${Prefixes.Setup.getProductCategoryAssc}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
