import SNOMEDService from "../services/snomed-service.js";

export default class SNOMEDController {
  static async createSNOMED(req, res) {
    try {
      const newSNOMED = await SNOMEDService.createSNOMED(req.body);
      res.status(201).json(newSNOMED);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateSNOMED(req, res) {
    try {
      const updatedSNOMED = await SNOMEDService.updateSNOMED(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedSNOMED);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllSNOMED(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const snomedList = await SNOMEDService.searchSNOMED(query);
        res.status(200).json(snomedList);
      } else {
        const snomedList = await SNOMEDService.getAllSNOMED();
        res.status(200).json(snomedList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getSNOMEDById(req, res) {
    try {
      const snomed = await SNOMEDService.getSNOMEDById(req.params.uuid);
      res.status(200).json(snomed);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteSNOMED(req, res) {
    try {
      await SNOMEDService.deleteSNOMED(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
