import { Request, Response } from "express";
import { readAllData, readDataByKey } from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getPriceProfile = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.priceProfile}${id}`)
      : await readAllData(`${Prefixes.Setup.priceProfile}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getPriceProfileDiagrams = async (req: Request, res: Response) => {
  try {
    const id = req?.params?.profileId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.priceProfileDiagram}${id}`)
      : await readAllData(`${Prefixes.Setup.priceProfileDiagram}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
