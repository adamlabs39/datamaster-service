import { Router } from "express";
import DokterController from "../controllers/dokter-controller.js";

const dokterRouter = Router();
// Dokter
dokterRouter.post("/dokter", DokterController.createDokter);
dokterRouter.put("/dokter/:uuid", DokterController.updateDokter);
dokterRouter.get("/dokter", DokterController.getAllDokter);
dokterRouter.get("/dokter/aktif", DokterController.getAllDokterAktif);
dokterRouter.get("/dokter/:uuid", DokterController.getDokterById);
dokterRouter.delete("/dokter/:uuid", DokterController.deleteDokter);

export default dokterRouter;
