import { Request, Response } from "express";
import { readAllData, readDataByKey } from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getAttributes = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.attributeId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.attribute}${id}`)
      : await readAllData(`${Prefixes.Setup.attribute}*`);

    if (data) {
      res.status(200).send(({ data }));
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
