import LOINCService from "../services/loinc-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class LOINCController {
  static async createLOINC(req, res, nextFunction) {
    try {
      const newLOINC = await LOINCService.createLOINC(req.body);
      res.status(201).json(newLOINC);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateLOINC(req, res, nextFunction) {
    try {
      const updatedLOINC = await LOINCService.updateLOINC(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedLOINC);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllLOINC(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const loincList = await LOINCService.searchLOINC(query, page, pageSize);
        res.status(200).json(loincList);
      } else {
        const loincList = await LOINCService.getAllLOINC(page, pageSize);
        res.status(200).json(loincList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importLOINC(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await LOINCService.importLOINC(req.file.path);
      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportLOINC(req, res, nextFunction) {
    try {
      const data = await LOINCService.exportLOINC();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllLOINCAktif(req, res, nextFunction) {
    try {
      const loincList = await LOINCService.getAllLOINCAktif();
      res.status(200).json(loincList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getLOINCById(req, res, nextFunction) {
    try {
      const loinc = await LOINCService.getLOINCById(req.params.uuid);
      res.status(200).json(loinc);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteLOINC(req, res, nextFunction) {
    try {
      const loinc = await LOINCService.deleteLOINC(req.params.uuid);
      res.status(200).send(loinc);
    } catch (error) {
      nextFunction(error);
    }
  }
}
