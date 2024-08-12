import { Router } from "express";
import DokterController from "../controllers/dokter-controller.js";
import multer from "multer";

const dokterRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// Dokter
dokterRouter.post("/dokter", DokterController.createDokter);
dokterRouter.put("/dokter/:uuid", DokterController.updateDokter);
dokterRouter.get("/dokter", DokterController.getAllDokter);
dokterRouter.post(
  "/dokter/import",
  upload.single("file"),
  DokterController.importDokter
);
dokterRouter.get("/dokter/export", DokterController.exportDokter);
dokterRouter.get("/dokter/aktif", DokterController.getAllDokterAktif);
dokterRouter.get("/dokter/:uuid", DokterController.getDokterById);
dokterRouter.delete("/dokter/:uuid", DokterController.deleteDokter);

export default dokterRouter;
