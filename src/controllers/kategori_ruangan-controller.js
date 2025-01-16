import KategoriRuanganService from "../services/kategori_ruangan-service.js";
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

export default class KategoriRuanganController {
  static async createKategoriRuangan(req, res, nextFunction) {
    try {
      const body = { ...req.body, faskes_uuid: req.author.faskesUuid };
      const result = await KategoriRuanganService.createKategoriRuangan(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateKategoriRuangan(req, res, nextFunction) {
    try {
      const result = await KategoriRuanganService.updateKategoriRuangan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllKategoriRuangan(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;
      const faskes_uuid = req.author.faskesUuid;
      const result = await KategoriRuanganService.getAllKategoriRuangan(name, page, pageSize, faskes_uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importKategoriRuangan(req, res, nextFunction) {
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

      const result = await KategoriRuanganService.importKategoriRuangan(
        req.author.faksesUuid ?? faskes_uuid_dummy,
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
      const result = await KategoriRuanganService.exportKategoriRuangan();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllKategoriRuanganAktif(req, res, nextFunction) {
    try {
      const offset = req.query.offset || 1;
      const limit = req.query.limit || 10;
      const order_by = req.query.order_by || "ASC";
      const search = req.query.search || null;
      const faskes_uuid = req.author.faskesUuid;
      const status = req.is_actice || true;
      const result = await KategoriRuanganService.getAllKategoriRuanganAktif({limit, offset, order_by, search, faskes_uuid, status});
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getKategoriRuanganById(req, res, nextFunction) {
    try {
      const result = await KategoriRuanganService.getKategoriRuanganById(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteKategoriRuangan(req, res, nextFunction) {
    try {
      const result = await KategoriRuanganService.deleteKategoriRuangan(
        req.params.uuid
      );
      res.status(200).send(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
