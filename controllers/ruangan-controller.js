import RuanganService from "../services/ruangan-service.js";

export default class RuanganController {
  static async createRuangan(req, res) {
    try {
      const newRuangan = await RuanganService.createRuangan(req.body);
      res.status(201).json(newRuangan);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateRuangan(req, res) {
    try {
      const updatedRuangan = await RuanganService.updateRuangan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedRuangan);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllRuangan(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const ruanganList = await RuanganService.searchRuangan(query);
        res.status(200).json(ruanganList);
      } else {
        const ruanganList = await RuanganService.getAllRuangan();
        res.status(200).json(ruanganList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getRuanganById(req, res) {
    try {
      const ruangan = await RuanganService.getRuanganById(req.params.uuid);
      res.status(200).json(ruangan);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteRuangan(req, res) {
    try {
      await RuanganService.deleteRuangan(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
