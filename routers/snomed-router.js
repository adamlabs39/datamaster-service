import { Router } from "express";
import SNOMEDController from "../controllers/snomed-controller.js";

const snomedRouter = Router();

// SNOMED
snomedRouter.post("/snomed", SNOMEDController.createSNOMED);
snomedRouter.put("/snomed/:uuid", SNOMEDController.updateSNOMED);
snomedRouter.get("/snomed", SNOMEDController.getAllSNOMED);
snomedRouter.post("/snomed/import", SNOMEDController.importSNOMED);
snomedRouter.get("/snomed/export", SNOMEDController.exportSNOMED);
snomedRouter.get("/snomed/aktif", SNOMEDController.getAllSNOMEDAktif);
snomedRouter.get("/snomed/:uuid", SNOMEDController.getSNOMEDById);
snomedRouter.delete("/snomed/:uuid", SNOMEDController.deleteSNOMED);

export default snomedRouter;
