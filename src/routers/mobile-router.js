import express from 'express';
import FaskesController from '../controllers/faskes-controller.js';
import { apiKeyMiddleware } from '../middlewares/apiKey-middleware.js';

const mobileRouts = express.Router();
mobileRouts.get("/mobile/faskes/:uuid", apiKeyMiddleware, FaskesController.getDetailForPatient);
mobileRouts.get("/mobile/faskes", apiKeyMiddleware, FaskesController.findAllFaskesIncludeAddressAndPoli);
export { mobileRouts };