import LokasiService from "../services/lokasi-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
  messageErrorOnlyExcel,
} from "../validations/message-validation-error.js";
import path from "path";
import BadRequestException from "../errors/bad_request-exception.js";

export default class LokasiController {
  static async createLokasi(req, res, nextFunction) {
    try {
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      const result = await LokasiService.createLokasi(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateLokasi(req, res, nextFunction) {
    try {
      const result = await LokasiService.updateLokasi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importLokasi(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound,
          404
        );
      }

      const ext = path.extname(req.file.originalname).toLowerCase();
      if (ext !== ".xls" && ext !== ".xlsx") {
        throw new BadRequestException(
          messageErrorImport,
          messageErrorOnlyExcel
        );
      }
      const result = await LokasiService.importLokasi(
        req.author.faskesUuid ?? faskes_uuid_dummy,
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

  static async exportLokasi(req, res, nextFunction) {
    try {
      const result = await LokasiService.exportLokasi();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllLokasi(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const name = req.query.name;

      const result = await LokasiService.getAllLokasi(name, page, pageSize, req.author.faskesUuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllLokasiAktif(req, res, nextFunction) {
    try {
      const result = await LokasiService.getAllLokasiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getLokasiById(req, res, nextFunction) {
    try {
      const result = await LokasiService.getLokasiById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteLokasi(req, res, nextFunction) {
    try {
      const result = await LokasiService.deleteLokasi(req.params.uuid);
      res.status(200).send(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
