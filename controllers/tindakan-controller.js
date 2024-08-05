import TindakanService from "../services/tindakan-service.js";

export default class TindakanController {
  static async createTindakan(req, res) {
    try {
      const newTindakan = await TindakanService.createTindakan(req.body);
      res.status(201).json(newTindakan);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateTindakan(req, res) {
    try {
      const updatedTindakan = await TindakanService.updateTindakan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedTindakan);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllTindakan(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const tindakanList = await TindakanService.searchTindakan(query);
        res.status(200).json(tindakanList);
      } else {
        const tindakanList = await TindakanService.getAllTindakan();
        res.status(200).json(tindakanList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getTindakanById(req, res) {
    try {
      const tindakan = await TindakanService.getTindakanById(req.params.uuid);
      res.status(200).json(tindakan);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteTindakan(req, res) {
    try {
      await TindakanService.deleteTindakan(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
