import TarifService from "../services/tarif-service.js";

export default class TarifController {
  static async createTarif(req, res) {
    try {
      const newTarif = await TarifService.createTarif(req.body);
      res.status(201).json(newTarif);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateTarif(req, res) {
    try {
      const updatedTarif = await TarifService.updateTarif(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedTarif);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllTarif(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const tarifList = await TarifService.searchTarif(query);
        res.status(200).json(tarifList);
      } else {
        const tarifList = await TarifService.getAllTarif();
        res.status(200).json(tarifList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getTarifById(req, res) {
    try {
      const tarif = await TarifService.getTarifById(req.params.uuid);
      res.status(200).json(tarif);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteTarif(req, res) {
    try {
      await TarifService.deleteTarif(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
