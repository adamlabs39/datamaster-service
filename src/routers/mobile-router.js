import express from "express";
import FaskesController from "../controllers/faskes-controller.js";
import LokasiController from "../controllers/lokasi-controller.js";
import PractitionerController from "../controllers/practitioner-controller.js";
import { apiKeyMiddleware } from "../middlewares/apiKey-middleware.js";

const mobileRouts = express.Router();
mobileRouts.get(
  "/mobile/faskes/:uuid",
  apiKeyMiddleware,
  FaskesController.getDetailForPatient
);
mobileRouts.get(
  "/mobile/faskes",
  apiKeyMiddleware,
  FaskesController.findAllFaskesIncludeAddressAndPoli
);
mobileRouts.get(
  "/mobile/lokasi/poli/aktif",
  apiKeyMiddleware,
  LokasiController.getAllLokasiPoliAktifMobile
);
mobileRouts.get(
  "/mobile/practitioner/poli/aktif",
  apiKeyMiddleware,
  PractitionerController.getAllPractitionerAktifByPoliMobile
);
export { mobileRouts };
