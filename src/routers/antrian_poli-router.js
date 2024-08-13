import { Router } from "express";
import multer from "multer";
import AntrianPoliController from "../controllers/antrian_poli-controller.js";

const antrianPoliRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// AntrianPoli
antrianPoliRouter.post(
  "/antrian-poli",
  AntrianPoliController.createAntrianPoli
);
antrianPoliRouter.put(
  "/antrian-poli/:uuid",
  AntrianPoliController.updateAntrianPoli
);
antrianPoliRouter.get("/antrian-poli", AntrianPoliController.getAllAntrianPoli);
antrianPoliRouter.get(
  "/antrian-poli/export",
  AntrianPoliController.exportAntrianPoli
);
antrianPoliRouter.post(
  "/antrian-poli/import",
  upload.single("file"),
  AntrianPoliController.importAntrianPoli
);
antrianPoliRouter.get(
  "/antrian-poli/:uuid",
  AntrianPoliController.getAntrianPoliById
);
antrianPoliRouter.delete(
  "/antrian-poli/:uuid",
  AntrianPoliController.deleteAntrianPoli
);

export default antrianPoliRouter;
