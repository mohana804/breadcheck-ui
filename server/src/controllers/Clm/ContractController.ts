import { Request, Response } from "express";
import {
  readAllData,
  readDataByKey
} from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

// get all Contracts
export const getContracts = async (req: Request, res: Response) => {
  try {

    const id = req?.query?.id;

    const data = id ?
      await readDataByKey(`${Prefixes.Clm.contract}${id}`) :
      await readAllData(`${Prefixes.Clm.contract}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: 'invalid query' });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
}
