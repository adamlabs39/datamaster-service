import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import PegawaiService from "../services/pegawai-service.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
  messageErrorOnlyExcel,
} from "../validations/message-validation-error.js";
import path from "path";
import BadRequestException from "../errors/bad_request-exception.js";

export default class PegawaiController {
  static async createPegawai(req, res, nextFunction) {
    try {
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      const result = await PegawaiService.createPegawai(body);
      res.status(201).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async updatePegawai(req, res, nextFunction) {
    try {
      const result = await PegawaiService.updatePegawai(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      console.log("error", error);
      console.log("body", req.body);
      nextFunction(error);
    }
  }

  static async getAllPegawai(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;
      const type = req.query.type;

      const result = await PegawaiService.getAllPegawai(
        name,
        type,
        page,
        pageSize
      );
      res.status(200).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async getPegawaiAktif(req, res, nextFunction) {
    try {
      const result = await PegawaiService.getAllPegawaiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPegawaiById(req, res, nextFunction) {
    try {
      const result = await PegawaiService.getPegawaiById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importPegawai(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound
        );
      }
      const ext = path.extname(req.file.originalname).toLowerCase();
      if (ext !== ".xls" && ext !== ".xlsx") {
        throw new BadRequestException(
          messageErrorImport,
          messageErrorOnlyExcel
        );
      }
      const result = await PegawaiService.importPegawai(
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

  static async exportPegawai(req, res, nextFunction) {
    try {
      const result = await PegawaiService.exportPegawai();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deletePegawai(req, res, nextFunction) {
    try {
      const result = await PegawaiService.deletePegawai(req.params.uuid);
      res.status(200).send(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
