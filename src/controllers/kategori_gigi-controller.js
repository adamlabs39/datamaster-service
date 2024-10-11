import NotFoundException from "../errors/notfound-exception.js";
import deleteFile from "../helpers/delete-file.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import KategoriGigiService from "../services/kategori_gigi-service.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
} from "../validations/message-validation-error.js";

export default class KategoriGigiController {
  static async createKategoriGigi(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const result = await KategoriGigiService.createKategoriGigi(body);
      res.status(201).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async updateKategoriGigi(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.updateKategoriGigi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllKategoriGigi(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const display = req.query.display;

      const result = await KategoriGigiService.getAllKategoriGigi(
        display,
        page,
        pageSize
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getKategoriGigiAktif(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.getAllKategoriGigiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getKategoriGigiByUuid(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.getKategoriGigiByUuid(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importKategoriGigi(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound,
          404
        );
      }

      const result = await KategoriGigiService.importKategoriGigi(
        faskes_uuid_dummy,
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

  static async exportKategoriGigi(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.exportKategoriGigi();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteKategoriGigi(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.deleteKategoriGigi(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
