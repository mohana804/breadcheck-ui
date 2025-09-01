import { Router } from "express";
export let clmRouters = Router();

import { getContracts } from "../controllers/Clm/ContractController";
import { getClauses } from "../controllers/Clm/ClauseController";

clmRouters.get("/contracts", getContracts);
clmRouters.get("/contract", getContracts);

clmRouters.get("/clauses", getClauses);

export default clmRouters;
