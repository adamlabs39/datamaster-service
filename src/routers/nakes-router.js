import { Router } from "express";
import multer from "multer";
import NakesController from "../controllers/nakes-controller.js";

const nakesRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// Nakes
nakesRouter.post("/nakes", NakesController.createNakes);
nakesRouter.put("/nakes/:uuid", NakesController.updateNakes);
nakesRouter.get("/nakes", NakesController.getAllNakes);
nakesRouter.get("/nakes/export", NakesController.exportNakes);
nakesRouter.post(
  "/nakes/import",
  upload.single("file"),
  NakesController.importNakes
);
nakesRouter.get("/nakes/aktif", NakesController.getNakesAktif);
nakesRouter.get("/nakes/:uuid", NakesController.getNakesById);
nakesRouter.delete("/nakes/:uuid", NakesController.deleteNakes);

export default nakesRouter;
