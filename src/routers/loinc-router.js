import { Router } from "express";
import LOINCController from "../controllers/loinc-controller.js";
import multer from "multer";

const loincRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// LOINC
loincRouter.post("/loinc", LOINCController.createLOINC);
loincRouter.put("/loinc/:uuid", LOINCController.updateLOINC);
loincRouter.get("/loinc", LOINCController.getAllLOINC);
loincRouter.get("/loinc/export", LOINCController.exportLOINC);
loincRouter.post(
  "/loinc/import",
  upload.single("file"),
  LOINCController.importLOINC
);
loincRouter.get("/loinc/aktif", LOINCController.getAllLOINCAktif);
loincRouter.get("/loinc/:uuid", LOINCController.getLOINCById);
loincRouter.delete("/loinc/:uuid", LOINCController.deleteLOINC);

export default loincRouter;
