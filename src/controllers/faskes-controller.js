import FaskesService from "../services/faskes-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
export default class FaskesController {
  static async createFaskes(req, res, nextFunction) {
    try {
      const newFaskes = await FaskesService.createFaskes(req.body);
      res.status(201).json(newFaskes);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateFaskes(req, res, nextFunction) {
    try {
      const updatedFaskes = await FaskesService.updateFaskes(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedFaskes);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllFaskes(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const query = req.query.name;

      if (query) {
        const faskesList = await FaskesService.searchFaskes(
          query,
          page,
          pageSize
        );
        res.status(200).json(faskesList);
      } else {
        const faskesList = await FaskesService.getAllFaskes(page, pageSize);
        res.status(200).json(faskesList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importFaskes(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await FaskesService.importFaskes(req.file.path);

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }

      nextFunction(error);
    }
  }

  static async exportFaskes(req, res, nextFunction) {
    try {
      const data = await FaskesService.exportFaskes();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllFaskesAktif(req, res, nextFunction) {
    try {
      const faskesList = await FaskesService.getAllFaskesAktif();
      res.status(200).json(faskesList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getFaskesById(req, res, nextFunction) {
    try {
      const faskes = await FaskesService.getFaskesById(req.params.uuid);
      res.status(200).json(faskes);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteFaskes(req, res, nextFunction) {
    try {
      const faskes = await FaskesService.deleteFaskes(req.params.uuid);
      res.status(200).json(faskes);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async restoreFaskes(req, res, nextFunction) {
    try {
      await FaskesService.restoreFaskes(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      nextFunction(error);
    }
  }
}
