import SuratService from "../services/surat-service.js";

export default class SuratController {
  static async createSurat(req, res) {
    try {
      const newSurat = await SuratService.createSurat(req.body);
      res.status(201).json(newSurat);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateSurat(req, res) {
    try {
      const updatedSurat = await SuratService.updateSurat(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedSurat);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllSurat(req, res) {
    try {
      const query = req.query.name;

      // console.log("f", query);
      if (query) {
        const suratList = await SuratService.searchSurat(query);
        res.status(200).json(suratList);
      } else {
        const suratList = await SuratService.getAllSurat();
        res.status(200).json(suratList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getSuratById(req, res) {
    try {
      const surat = await SuratService.getSuratById(req.params.uuid);
      res.status(200).json(surat);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteSurat(req, res) {
    try {
      await SuratService.deleteSurat(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
