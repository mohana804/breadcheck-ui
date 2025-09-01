import { Router } from 'express';
import { getPreferences } from '../controllers/Idm/AuthController';

export let idmRouters = Router();

idmRouters.get("/preferences/all", getPreferences);
idmRouters.get("/preferences/getUserPreference", getPreferences);

export default idmRouters;
