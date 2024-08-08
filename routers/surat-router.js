import { Router } from "express";
import SuratController from "../controllers/surat-controller.js";

const suratRouter = Router();

// Surat
suratRouter.post("/surat", SuratController.createSurat);
suratRouter.put("/surat/:uuid", SuratController.updateSurat);
suratRouter.get("/surat", SuratController.getAllSurat);
suratRouter.post("/surat/import", SuratController.importSurat);
suratRouter.get("/surat/export", SuratController.exportSurat);
suratRouter.get("/surat/aktif", SuratController.getAllSuratAktif);
suratRouter.get("/surat/:uuid", SuratController.getSuratById);
suratRouter.delete("/surat/:uuid", SuratController.deleteSurat);

export default suratRouter;
