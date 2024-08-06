import DokterService from "../services/dokter-service.js";

export default class DokterController {
  static async createDokter(req, res, nextFunction) {
    try {
      const newDokter = await DokterService.createDokter(req.body);
      res.status(201).json(newDokter);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateDokter(req, res) {
    try {
      const updatedDokter = await DokterService.updateDokter(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedDokter);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllDokter(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const dokterList = await DokterService.searchDokter(query);
        res.status(200).json(dokterList);
      } else {
        const dokterList = await DokterService.getAllDokter(page, pageSize);
        res.status(200).json(dokterList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getDokterById(req, res) {
    try {
      const dokter = await DokterService.getDokterById(req.params.uuid);
      res.status(200).json(dokter);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteDokter(req, res) {
    try {
      const dokter = await DokterService.deleteDokter(req.params.uuid);
      res.status(200).send(dokter);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
