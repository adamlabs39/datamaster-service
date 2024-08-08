import { Router } from "express";
import LokasiController from "../controllers/lokasi-controller.js";

const lokasiRouter = Router();

// Lokasi
lokasiRouter.post("/lokasi", LokasiController.createLokasi);
lokasiRouter.put("/lokasi/:uuid", LokasiController.updateLokasi);
lokasiRouter.get("/lokasi", LokasiController.getAllLokasi);
lokasiRouter.get("/lokasi/export", LokasiController.exportLokasi);
lokasiRouter.post("/lokasi/import", LokasiController.importLokasi);
lokasiRouter.get("/lokasi/aktif", LokasiController.getAllLokasiAktif);
lokasiRouter.get("/lokasi/:uuid", LokasiController.getLokasiById);
lokasiRouter.delete("/lokasi/:uuid", LokasiController.deleteLokasi);

export default lokasiRouter;
