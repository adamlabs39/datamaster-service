import SuratService from "../services/surat-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import { messageErrorFileNotFound } from "../validations/message-validation-error.js";

export default class SuratController {
  static async createSurat(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      const result = await SuratService.createSurat(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateSurat(req, res, nextFunction) {
    try {
      const result = await SuratService.updateSurat(req.params.uuid, req.body);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSurat(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;

      const result = await SuratService.getAllSurat(name, page, pageSize);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSuratAktif(req, res, nextFunction) {
    try {
      const result = await SuratService.getAllSuratAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
  static async importSurat(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(messageErrorFileNotFound, 404);
      }
      const result = await SuratService.importSurat(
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

  static async exportSurat(req, res, nextFunction) {
    try {
      const result = await SuratService.exportSurat();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getSuratById(req, res, nextFunction) {
    try {
      const result = await SuratService.getSuratById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteSurat(req, res, nextFunction) {
    try {
      const result = await SuratService.deleteSurat(req.params.uuid);
      res.status(200).send(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }
}
