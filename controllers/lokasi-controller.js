import LokasiService from "../services/lokasi-service.js";

export default class LokasiController {
  static async createLokasi(req, res) {
    try {
      const newLokasi = await LokasiService.createLokasi(req.body);
      res.status(201).json(newLokasi);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateLokasi(req, res) {
    try {
      const updatedLokasi = await LokasiService.updateLokasi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedLokasi);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllLokasi(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const lokasiList = await LokasiService.searchLokasi(query);
        res.status(200).json(lokasiList);
      } else {
        const lokasiList = await LokasiService.getAllLokasi();
        res.status(200).json(lokasiList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getLokasiById(req, res) {
    try {
      const lokasi = await LokasiService.getLokasiById(req.params.uuid);
      res.status(200).json(lokasi);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteLokasi(req, res) {
    try {
      await LokasiService.deleteLokasi(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
