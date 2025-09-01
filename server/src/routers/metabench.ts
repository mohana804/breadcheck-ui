import { Router } from 'express';
import { getSelections } from '../controllers/Metabench/MetabenchController';

export let metabenchRouters = Router();

metabenchRouters.get("/selections", getSelections);
metabenchRouters.get("/selections?objectId=:objectId", getSelections);

export default metabenchRouters;
