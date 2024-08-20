import KategoriRuanganService from "../services/kategori_ruangan-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class KategoriRuanganController {
  static async createKategoriRuangan(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newKategoriRuangan =
        await KategoriRuanganService.createKategoriRuangan(body);
      res.status(201).json(newKategoriRuangan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateKategoriRuangan(req, res, nextFunction) {
    try {
      const updatedKategoriRuangan =
        await KategoriRuanganService.updateKategoriRuangan(
          req.params.uuid,
          req.body
        );
      res.status(200).json(updatedKategoriRuangan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllKategoriRuangan(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const kategoriRuanganList =
          await KategoriRuanganService.searchKategoriRuangan(
            query,
            page,
            pageSize
          );
        res.status(200).json(kategoriRuanganList);
      } else {
        const kategoriRuanganList =
          await KategoriRuanganService.getAllKategoriRuangan(page, pageSize);
        res.status(200).json(kategoriRuanganList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importKategoriRuangan(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        // Kembalikan pesan error jika file tidak ditemukan
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await KategoriRuanganService.importKategoriRuangan(
        req.file.path
      );

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportKategoriRuangan(req, res, nextFunction) {
    try {
      const data = await KategoriRuanganService.exportKategoriRuangan();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllKategoriRuanganAktif(req, res, nextFunction) {
    try {
      const kategoriRuanganList =
        await KategoriRuanganService.getAllKategoriRuanganAktif();
      res.status(200).json(kategoriRuanganList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getKategoriRuanganById(req, res, nextFunction) {
    try {
      const kategoriRuangan =
        await KategoriRuanganService.getKategoriRuanganById(req.params.uuid);
      res.status(200).json(kategoriRuangan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteKategoriRuangan(req, res, nextFunction) {
    try {
      const kategori_ruangan =
        await KategoriRuanganService.deleteKategoriRuangan(req.params.uuid);
      res.status(204).send(kategori_ruangan);
    } catch (error) {
      nextFunction(error);
    }
  }
}
