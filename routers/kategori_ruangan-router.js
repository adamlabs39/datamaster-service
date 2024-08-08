import { Router } from "express";
import KategoriRuanganController from "../controllers/kategori_ruangan-controller.js";

const kategoriRuanganRouter = Router();

// Kategori Ruangan
kategoriRuanganRouter.post(
  "/kategori-ruangan",
  KategoriRuanganController.createKategoriRuangan
);
kategoriRuanganRouter.put(
  "/kategori-ruangan/:uuid",
  KategoriRuanganController.updateKategoriRuangan
);
kategoriRuanganRouter.get(
  "/kategori-ruangan",
  KategoriRuanganController.getAllKategoriRuangan
);
kategoriRuanganRouter.get(
  "/kategori-ruangan/export",
  KategoriRuanganController.exportKategoriRuangan
);
kategoriRuanganRouter.post(
  "/kategori-ruangan/import",
  KategoriRuanganController.importKategoriRuangan
);
kategoriRuanganRouter.get(
  "/kategori-ruangan/aktif",
  KategoriRuanganController.getAllKategoriRuanganAktif
);
kategoriRuanganRouter.get(
  "/kategori-ruangan/:uuid",
  KategoriRuanganController.getKategoriRuanganById
);
kategoriRuanganRouter.delete(
  "/kategori-ruangan/:uuid",
  KategoriRuanganController.deleteKategoriRuangan
);

export default kategoriRuanganRouter;
