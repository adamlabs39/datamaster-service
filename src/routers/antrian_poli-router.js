import { Router } from "express";
import multer from "multer";
import AntrianPoliController from "../controllers/antrian_poli-controller.js";

const antrianPoliRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// AntrianPoli
antrianPoliRouter.post(
  "/antrian_poli",
  AntrianPoliController.createAntrianPoli
);
antrianPoliRouter.put(
  "/antrian_poli/:uuid",
  AntrianPoliController.updateAntrianPoli
);
antrianPoliRouter.get("/antrian_poli", AntrianPoliController.getAllAntrianPoli);
antrianPoliRouter.get(
  "/antrian_poli/export",
  AntrianPoliController.exportAntrianPoli
);
antrianPoliRouter.post(
  "/antrian_poli/import",
  upload.single("file"),
  AntrianPoliController.importAntrianPoli
);
antrianPoliRouter.get(
  "/antrian_poli/:uuid",
  AntrianPoliController.getAntrianPoliById
);
antrianPoliRouter.delete(
  "/antrian_poli/:uuid",
  AntrianPoliController.deleteAntrianPoli
);

export default antrianPoliRouter;
