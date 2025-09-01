import { Request, Response } from "express";
import { Prefixes } from "../../constants/app";
import {
  readAllData,
  readDataByKey,
  readPaginatedData,
} from "../../middlewares/redis";

export const getApprovalProcess = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.targetObject;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.approvalProcess}${id}`)
      : await readAllData(`${Prefixes.Setup.approvalProcess}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getApprovalProcessBytargetObject = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.targetObject;
    const data = id
      ? await readDataByKey(
          `${Prefixes.Setup.approvalProcessBytargetObject}${id}`
        )
      : await readAllData(`${Prefixes.Setup.approvalProcessBytargetObject}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getApprovalRequestTransactionByTargetObject = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.targetObject;
    const page = Number(req.query.page) || 0;
    const size = Number(req.query.size) || 10;
    const data = await readPaginatedData(
      `${Prefixes.Setup.approvalRequestTransactionByTargetObject}${id}`,
      page,
      size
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

export const getApprovalStepsByProcessId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.approvalProcessId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.approvalStepsByProcessId}${id}`)
      : await readAllData(`${Prefixes.Setup.approvalStepsByProcessId}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getApprovalRequestTransaction = async (
  req: Request,
  res: Response
) => {
  try {
    const targetObject = req?.query?.targetObject;
    const targetObjectId = req?.query?.targetObjectId;
    const data = await readDataByKey(
      `${Prefixes.Setup.approvalRequestTransactionByTargetObject}${targetObject}_${targetObjectId}`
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
