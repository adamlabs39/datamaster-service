import LokasiService from "../services/lokasi-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class LokasiController {
  static async createLokasi(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };

      const newLokasi = await LokasiService.createLokasi(body);
      res.status(201).json(newLokasi);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateLokasi(req, res, nextFunction) {
    try {
      const updatedLokasi = await LokasiService.updateLokasi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedLokasi);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importLokasi(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await LokasiService.importLokasi(req.file.path);
      await deleteFile(req.file.path);
      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportLokasi(req, res, nextFunction) {
    try {
      const data = await LokasiService.exportLokasi();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllLokasi(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const lokasiList = await LokasiService.searchLokasi(
          query,
          page,
          pageSize
        );
        res.status(200).json(lokasiList);
      } else {
        const lokasiList = await LokasiService.getAllLokasi(page, pageSize);
        res.status(200).json(lokasiList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllLokasiAktif(req, res, nextFunction) {
    try {
      const lokasiList = await LokasiService.getAllLokasiAktif();
      res.status(200).json(lokasiList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getLokasiById(req, res, nextFunction) {
    try {
      const lokasi = await LokasiService.getLokasiById(req.params.uuid);
      res.status(200).json(lokasi);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteLokasi(req, res, nextFunction) {
    try {
      const lokasi = await LokasiService.deleteLokasi(req.params.uuid);
      res.status(200).send(lokasi);
    } catch (error) {
      nextFunction(error);
    }
  }
}
