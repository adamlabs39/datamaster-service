import { Router } from "express";
import SNOMEDController from "../controllers/snomed-controller.js";
import multer from "multer";

const snomedRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// SNOMED
snomedRouter.post("/snomed", SNOMEDController.createSNOMED);
snomedRouter.put("/snomed/:uuid", SNOMEDController.updateSNOMED);
snomedRouter.get("/snomed", SNOMEDController.getAllSNOMED);
snomedRouter.post(
  "/snomed/import",
  upload.single("file"),
  SNOMEDController.importSNOMED
);
snomedRouter.get("/snomed/export", SNOMEDController.exportSNOMED);
snomedRouter.get("/snomed/aktif", SNOMEDController.getAllSNOMEDAktif);
snomedRouter.get("/snomed/:uuid", SNOMEDController.getSNOMEDById);
snomedRouter.delete("/snomed/:uuid", SNOMEDController.deleteSNOMED);

export default snomedRouter;
