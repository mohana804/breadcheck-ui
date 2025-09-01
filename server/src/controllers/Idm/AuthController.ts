import { Request, Response } from "express";
import {
  readAllData,
  readDataByKey
} from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getPreferences = async (req: Request, res: Response) => {
  try {

    const emailId = req?.query?.emailId;

    const data = emailId ?
      await readDataByKey(`${Prefixes.Idm.user_preferences}${emailId}`) :
      await readAllData(`${Prefixes.Idm.user_preferences}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: 'invalid query' });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
}
