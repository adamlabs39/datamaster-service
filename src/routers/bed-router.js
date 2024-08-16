import { Router } from "express";
import multer from "multer";
import BedController from "../controllers/bed-controller.js";

const bedRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// Bed
bedRouter.post("/bed", BedController.createBed);
bedRouter.put("/bed/:uuid", BedController.updateBed);
bedRouter.get("/bed", BedController.getAllBed);
bedRouter.get("/bed/export", BedController.exportBed);
bedRouter.post("/bed/import", upload.single("file"), BedController.importBed);
bedRouter.get("/bed/aktif", BedController.getAllBedAktif);
bedRouter.get("/bed/:uuid", BedController.getBedById);
bedRouter.delete("/bed/:uuid", BedController.deleteBed);

export default bedRouter;
