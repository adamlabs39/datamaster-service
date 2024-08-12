import RuanganService from "../services/ruangan-service.js";
import deleteFile from "../helpers/delete-file.js";

export default class RuanganController {
  static async createRuangan(req, res, nextFunction) {
    try {
      const newRuangan = await RuanganService.createRuangan(req.body);
      res.status(201).json(newRuangan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateRuangan(req, res, nextFunction) {
    try {
      const updatedRuangan = await RuanganService.updateRuangan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedRuangan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllRuangan(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const ruanganList = await RuanganService.searchRuangan(
          query,
          page,
          pageSize
        );
        res.status(200).json(ruanganList);
      } else {
        const ruanganList = await RuanganService.getAllRuangan(page, pageSize);
        res.status(200).json(ruanganList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importRuangan(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new Error("File tidak ditemukan dalam request.");
      }
      const result = await RuanganService.importRuangan(req.file.path);
      deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      deleteFile(req.file.path);
      nextFunction(error);
    }
  }

  static async exportRuangan(req, res, nextFunction) {
    try {
      const data = await RuanganService.exportRuangan();
      res.status(200).json(data);
    } catch (error) {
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
      res.status(200).send(ruangan);
    } catch (error) {
      nextFunction(error);
    }
  }
}
