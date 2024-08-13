import ICD9Service from "../services/icd9-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class ICD9Controller {
  static async createICD9(req, res, nextFunction) {
    try {
      const newICD9 = await ICD9Service.createICD9(req.body);
      res.status(201).json(newICD9);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateICD9(req, res, nextFunction) {
    try {
      const updatedICD9 = await ICD9Service.updateICD9(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedICD9);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllICD9(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const icd9List = await ICD9Service.searchICD9(query, page, pageSize);
        res.status(200).json(icd9List);
      } else {
        const icd9List = await ICD9Service.getAllICD9(page, pageSize);
        res.status(200).json(icd9List);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importICD9(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await ICD9Service.importICD9(req.file.path);
      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportICD9(req, res, nextFunction) {
    try {
      const data = await ICD9Service.exportICD9();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllICD9Aktif(req, res, nextFunction) {
    try {
      const icd9List = await ICD9Service.getAllICD9Aktif();
      res.status(200).json(icd9List);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getICD9ById(req, res, nextFunction) {
    try {
      const icd9 = await ICD9Service.getICD9ById(req.params.uuid);
      res.status(200).json(icd9);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteICD9(req, res, nextFunction) {
    try {
      const icd9 = await ICD9Service.deleteICD9(req.params.uuid);
      res.status(204).send(icd9);
    } catch (error) {
      nextFunction(error);
    }
  }
}
