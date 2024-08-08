import { Router } from "express";
import FaskesController from "../controllers/faskes-controller.js";

const faskesRouter = Router();

// Faskes
faskesRouter.post("/faskes", FaskesController.createFaskes);
faskesRouter.put("/faskes/:uuid", FaskesController.updateFaskes);
faskesRouter.get("/faskes", FaskesController.getAllFaskes);
faskesRouter.get("/faskes/aktif", FaskesController.getAllFaskesAktif);
faskesRouter.get("/faskes/:uuid", FaskesController.getFaskesById);
faskesRouter.delete("/faskes/:uuid", FaskesController.deleteFaskes);

export default faskesRouter;
