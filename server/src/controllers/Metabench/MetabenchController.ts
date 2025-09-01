import { Request, Response } from "express";
import {
  readAllData,
  readDataByKey
} from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getSelections = async (req: Request, res: Response) => {
  try {

    const objectId = req?.query?.objectId;

    const data = objectId ?
      await readDataByKey(`${Prefixes.Metabench.selections}${objectId}`) :
      await readAllData(`${Prefixes.Metabench.selections}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: 'invalid query' });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
}
