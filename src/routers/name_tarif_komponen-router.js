import { Router } from "express";
import multer from "multer";
import NameTarifKomponenController from "../controllers/name_tarif_komponen-controller.js";

const nameTarifKomponenRouter = Router();
const upload = multer({ dest: "src/uploads/" });

// Tarif
nameTarifKomponenRouter.post(
  "/name_tarif_komponen",
  NameTarifKomponenController.createNameTarifKomponen
);
nameTarifKomponenRouter.put(
  "/name_tarif_komponen/:uuid",
  NameTarifKomponenController.updateNameTarifKomponen
);
nameTarifKomponenRouter.get(
  "/name_tarif_komponen",
  NameTarifKomponenController.getAllNameTarifKomponen
);
nameTarifKomponenRouter.get(
  "/name_tarif_komponen/export",
  NameTarifKomponenController.exportNameTarifKomponen
);
nameTarifKomponenRouter.post(
  "/name_tarif_komponen/import",
  upload.single("file"),
  NameTarifKomponenController.importNameTarifKomponen
);
nameTarifKomponenRouter.get(
  "/name_tarif_komponen/aktif",
  NameTarifKomponenController.getAllNameTarifKomponenAktif
);
nameTarifKomponenRouter.get(
  "/name_tarif_komponen/:uuid",
  NameTarifKomponenController.getNameTarifKomponenById
);
nameTarifKomponenRouter.delete(
  "/name_tarif_komponen/:uuid",
  NameTarifKomponenController.deleteNameTarifKomponen
);

export default nameTarifKomponenRouter;
