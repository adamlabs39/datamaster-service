import PenjaminService from "../services/penjamin-service.js";

export default class PenjaminController {
  static async createPenjamin(req, res) {
    try {
      const newPenjamin = await PenjaminService.createPenjamin(req.body);
      res.status(201).json(newPenjamin);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updatePenjamin(req, res) {
    try {
      const updatedPenjamin = await PenjaminService.updatePenjamin(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedPenjamin);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllPenjamin(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const penjaminList = await PenjaminService.searchPenjamin(query);
        res.status(200).json(penjaminList);
      } else {
        const penjaminList = await PenjaminService.getAllPenjamin();
        res.status(200).json(penjaminList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getPenjaminById(req, res) {
    try {
      const penjamin = await PenjaminService.getPenjaminById(req.params.uuid);
      res.status(200).json(penjamin);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deletePenjamin(req, res) {
    try {
      await PenjaminService.deletePenjamin(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
