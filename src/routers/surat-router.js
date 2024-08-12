import { Router } from "express";
import SuratController from "../controllers/surat-controller.js";
import multer from "multer";

const suratRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// Surat
suratRouter.post("/surat", SuratController.createSurat);
suratRouter.put("/surat/:uuid", SuratController.updateSurat);
suratRouter.get("/surat", SuratController.getAllSurat);
suratRouter.post("/surat/import", SuratController.importSurat);
suratRouter.get(
  "/surat/export",
  upload.single("file"),
  SuratController.exportSurat
);
suratRouter.get("/surat/aktif", SuratController.getAllSuratAktif);
suratRouter.get("/surat/:uuid", SuratController.getSuratById);
suratRouter.delete("/surat/:uuid", SuratController.deleteSurat);

export default suratRouter;
