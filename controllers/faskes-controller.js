import FaskesService from "../services/faskes-service.js";

export default class FaskesController {
  static async createFaskes(req, res) {
    try {
      const newFaskes = await FaskesService.createFaskes(req.body);
      res.status(201).json(newFaskes);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateFaskes(req, res) {
    try {
      const updatedFaskes = await FaskesService.updateFaskes(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedFaskes);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllFaskes(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const faskesList = await FaskesService.searchFaskes(query);
        res.status(200).json(faskesList);
      } else {
        const faskesList = await FaskesService.getAllFaskes();
        res.status(200).json(faskesList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getFaskesById(req, res) {
    try {
      const faskes = await FaskesService.getFaskesById(req.params.uuid);
      res.status(200).json(faskes);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteFaskes(req, res) {
    try {
      await FaskesService.deleteFaskes(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
