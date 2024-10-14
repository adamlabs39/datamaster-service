import PenjaminService from "../services/penjamin-service.js";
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

export default class PenjaminController {
  static async createPenjamin(req, res, nextFunction) {
    try {
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      const result = await PenjaminService.createPenjamin(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updatePenjamin(req, res, nextFunction) {
    try {
      const result = await PenjaminService.updatePenjamin(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPenjamin(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;

      const result = await PenjaminService.getAllPenjamin(name, page, pageSize);
      res.status(200).json(result);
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
      const result = await PenjaminService.importPenjamin(
        req.author.faskesUuid ?? faskes_uuid_dummy,
        req.file.path
      );
      await deleteFile(req.file.path);
      res.status(200).json(result);
    } catch (error) {
      console.log(error);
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
