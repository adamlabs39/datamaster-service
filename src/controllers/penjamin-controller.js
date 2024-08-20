import PenjaminService from "../services/penjamin-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class PenjaminController {
  static async createPenjamin(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newPenjamin = await PenjaminService.createPenjamin(body);
      res.status(201).json(newPenjamin);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updatePenjamin(req, res, nextFunction) {
    try {
      const updatedPenjamin = await PenjaminService.updatePenjamin(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedPenjamin);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPenjamin(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const penjaminList = await PenjaminService.searchPenjamin(
          query,
          page,
          pageSize
        );
        res.status(200).json(penjaminList);
      } else {
        const penjaminList = await PenjaminService.getAllPenjamin(
          page,
          pageSize
        );
        res.status(200).json(penjaminList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPenjaminAktif(req, res, nextFunction) {
    try {
      const penjaminList = await PenjaminService.getAllPenjaminAktif();
      res.status(200).json(penjaminList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPenjaminById(req, res, nextFunction) {
    try {
      const penjamin = await PenjaminService.getPenjaminById(req.params.uuid);
      res.status(200).json(penjamin);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importPenjamin(req, res, nextFunction) {
    try {
      // Periksa apakah req.file ada dan memiliki path yang valid
      if (!req.file || !req.file.path) {
        // Kembalikan pesan error jika file tidak ditemukan
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      // Proses file dengan layanan
      const result = await PenjaminService.importPenjamin(req.file.path);

      // Hapus file setelah proses selesai
      await deleteFile(req.file.path);

      // Kirim respons berhasil
      res.status(200).json(result);
    } catch (error) {
      // Hapus file jika terjadi error
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportPenjamin(req, res, nextFunction) {
    try {
      const data = await PenjaminService.exportPenjamin();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deletePenjamin(req, res, nextFunction) {
    try {
      const penjamin = await PenjaminService.deletePenjamin(req.params.uuid);
      res.status(200).send(penjamin);
    } catch (error) {
      nextFunction(error);
    }
  }
}
