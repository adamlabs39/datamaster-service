import LOINCService from "../services/loinc-service.js";

export default class LOINCController {
  static async createLOINC(req, res) {
    try {
      const newLOINC = await LOINCService.createLOINC(req.body);
      res.status(201).json(newLOINC);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateLOINC(req, res) {
    try {
      const updatedLOINC = await LOINCService.updateLOINC(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedLOINC);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllLOINC(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const loincList = await LOINCService.searchLOINC(query);
        res.status(200).json(loincList);
      } else {
        const loincList = await LOINCService.getAllLOINC();
        res.status(200).json(loincList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getLOINCById(req, res) {
    try {
      const loinc = await LOINCService.getLOINCById(req.params.uuid);
      res.status(200).json(loinc);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteLOINC(req, res) {
    try {
      await LOINCService.deleteLOINC(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
