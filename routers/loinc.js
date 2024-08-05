import { Router } from "express";
import LOINCController from "../controllers/loinc-controller.js";

const loincRouter = Router();

// LOINC
loincRouter.post("/loinc", LOINCController.createLOINC);
loincRouter.put("/loinc/:uuid", LOINCController.updateLOINC);
loincRouter.get("/loinc", LOINCController.getAllLOINC);
loincRouter.get("/loinc/:uuid", LOINCController.getLOINCById);
loincRouter.delete("/loinc/:uuid", LOINCController.deleteLOINC);

export default loincRouter;
