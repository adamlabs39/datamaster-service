import express from "express";

import faskesRouter from "./faskes-router.js";
import organizationRouter from "./organization-router.js";
import lokasiRouter from "./lokasi-router.js";
import penjaminRouter from "./penjamin-router.js";
import diagnosisRouter from "./diagnosis-router.js";
import tindakanRouter from "./tindakan-router.js";
import tarifRouter from "./tarif-router.js";
import ruanganRouter from "./ruangan-router.js";
import kategoriRuanganRouter from "./kategori_ruangan-router.js";
import suratRouter from "./surat-router.js";
import loincRouter from "./loinc-router.js";
import snomedRouter from "./snomed-router.js";
import icd9Router from "./icd9-router.js";
import authorizationMiddleware from "../middlewares/auth-middleware.js";
import antrianPoliRouter from "./antrian_poli-router.js";
import bedRouter from "./bed-router.js";
import practitionerRouter from "./practitioner-router.js";
import pegawaiRouter from "./pegawai-router.js";
import mainMenuRouter from "./main_menu-router.js";
import subMenuRouter from "./sub_menu-router.js";
import actionMenuRouter from "./action_menu-router.js";
import practitionerPoliRouter from "./practitioner_poli-router.js";
import voucherRouter from "./voucher-router.js";
import nameTarifKomponenRouter from "./name_tarif_komponen-router.js";
import gigiRouter from "./gigi-router.js";

const router = express.Router();

router.use(authorizationMiddleware);

router.use(faskesRouter);
router.use(organizationRouter);
router.use(lokasiRouter);
router.use(penjaminRouter);
router.use(practitionerRouter);
router.use(diagnosisRouter);
router.use(tindakanRouter);
router.use(tarifRouter);
router.use(ruanganRouter);
router.use(kategoriRuanganRouter);
router.use(suratRouter);
router.use(loincRouter);
router.use(snomedRouter);
router.use(icd9Router);
router.use(antrianPoliRouter);
router.use(pegawaiRouter);
router.use(bedRouter);
router.use(mainMenuRouter);
router.use(subMenuRouter);
router.use(actionMenuRouter);
router.use(practitionerPoliRouter);
router.use(voucherRouter);
router.use(nameTarifKomponenRouter);
router.use(gigiRouter);

export default router;
