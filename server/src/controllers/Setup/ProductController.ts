import { Request, Response } from "express";
import {
  readAllData,
  readDataByKey,
  readPaginatedData,
} from "../../middlewares/redis";
import { Prefixes } from "../../constants/app";

export const getProducts = async (req: Request, res: Response) => {
  try {
    const id = req.query.id as string | undefined;
    const page = Number(req.query.page) || 0;
    const size = Number(req.query.size) || 10;
    let data: any;

    if (id) {
      data = await readDataByKey(`${Prefixes.Setup.product}${id}`);
    } else {
      data = await readPaginatedData(`${Prefixes.Setup.product}*`, page, size);
    }

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getAttributeGroups = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.attributeGroupId;
    const data = id
      ? await readDataByKey(`${Prefixes.Setup.attributeGroup}${id}`)
      : await readAllData(`${Prefixes.Setup.attributeGroup}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductBundles = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.productBundleId;

    const data = id
      ? await readDataByKey(`${Prefixes.Setup.productBundle}${id}`)
      : await readAllData(`${Prefixes.Setup.productBundle}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductCodes = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;

    const data = id
      ? await readDataByKey(`${Prefixes.Setup.productCode}${id}`)
      : await readAllData(`${Prefixes.Setup.productCode}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductFamilies = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;

    const data = id
      ? await readDataByKey(`${Prefixes.Setup.productFamily}${id}`)
      : await readAllData(`${Prefixes.Setup.productFamily}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductGroups = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;

    const data = id
      ? await readDataByKey(`${Prefixes.Setup.productGroup}${id}`)
      : await readAllData(`${Prefixes.Setup.productGroup}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getProductOptionGrps = async (req: Request, res: Response) => {
  try {
    const id = req?.query?.id;

    const data = id
      ? await readDataByKey(`${Prefixes.Setup.optionGroup}${id}`)
      : await readAllData(`${Prefixes.Setup.optionGroup}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};

export const getFeatureZProductsByCurrencyId = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req?.query?.relatedCurrencyId;

    const data = id
      ? await readDataByKey(`${Prefixes.Setup.featurezByPL}${id}`)
      : await readAllData(`${Prefixes.Setup.featurezByPL}*`);

    if (data) {
      res.status(200).send({ data });
    } else {
      res.status(404).json({ error: "invalid query" });
    }
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
};
