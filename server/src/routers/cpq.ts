import { Router } from 'express';
export let cpqRouters = Router();

import { getQuotes } from '../controllers/Cpq/QuoteController';

cpqRouters.get("/quotes", getQuotes);
cpqRouters.get("/quotes?id=:id", getQuotes);

export default cpqRouters;
