import RuanganService from "../services/ruangan-service.js";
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

export default class RuanganController {
  static async createRuangan(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = {...req.body, faskes_uuid: req.author.faskesUuid};
      const result = await RuanganService.createRuangan(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateRuangan(req, res, nextFunction) {
    try {
      const result = await RuanganService.updateRuangan(req.params.uuid, req.body);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllRuangan(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;
      const kategori_ruangan_uuid = req.query.kategori_ruangan_uuid;
      const kelas_ruangan = req.query.kelas_ruangan;
      const faskes_uuid = req.author.faskesUuid;
      const order_by = req.query.order_by || "DESC";
      const result = await RuanganService.getAllRuangan(
        name,
        kategori_ruangan_uuid,
        kelas_ruangan,
        page,
        pageSize, faskes_uuid, order_by
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importRuangan(req, res, nextFunction) {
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

      const result = await RuanganService.importRuangan(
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

  static async exportRuangan(req, res, nextFunction) {
    try {
      const data = await RuanganService.exportRuangan();
      res.status(200).json(data);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async getAllRuanganAktif(req, res, nextFunction) {
    try {
      const ruanganList = await RuanganService.getAllRuanganAktif();
      res.status(200).json(ruanganList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getRuanganById(req, res, nextFunction) {
    try {
      const ruangan = await RuanganService.getRuanganById(req.params.uuid);
      res.status(200).json(ruangan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteRuangan(req, res, nextFunction) {
    try {
      const ruangan = await RuanganService.deleteRuangan(req.params.uuid);
      res.status(200).json(ruangan);
    } catch (error) {
      nextFunction(error);
    }
  }
}
