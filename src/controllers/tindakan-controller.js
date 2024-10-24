import TindakanService from "../services/tindakan-service.js";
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

export default class TindakanController {
  static async createTindakan(req, res, nextFunction) {
    try {
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      const result = await TindakanService.createTindakan(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateTindakan(req, res, nextFunction) {
    try {
      const result = await TindakanService.updateTindakan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllTindakan(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;

      const result = await TindakanService.getAllTindakan(name, page, pageSize);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
  static async getAllTindakanAktif(req, res, nextFunction) {
    try {
      const result = await TindakanService.getAllTindakanAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importTindakan(req, res, nextFunction) {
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

      const result = await TindakanService.importTindakan(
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

  static async exportTindakan(req, res, nextFunction) {
    try {
      const result = await TindakanService.exportTindakan();
      res.status(200).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async getTindakanById(req, res, nextFunction) {
    try {
      const result = await TindakanService.getTindakanById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteTindakan(req, res, nextFunction) {
    try {
      const result = await TindakanService.deleteTindakan(req.params.uuid);
      res.status(200).send(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
