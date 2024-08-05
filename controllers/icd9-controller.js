import ICD9Service from "../services/icd9-service.js";

export default class ICD9Controller {
  static async createICD9(req, res) {
    try {
      const newICD9 = await ICD9Service.createICD9(req.body);
      res.status(201).json(newICD9);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateICD9(req, res) {
    try {
      const updatedICD9 = await ICD9Service.updateICD9(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedICD9);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllICD9(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const icd9List = await ICD9Service.searchICD9(query);
        res.status(200).json(icd9List);
      } else {
        const icd9List = await ICD9Service.getAllICD9();
        res.status(200).json(icd9List);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getICD9ById(req, res) {
    try {
      const icd9 = await ICD9Service.getICD9ById(req.params.uuid);
      res.status(200).json(icd9);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteICD9(req, res) {
    try {
      await ICD9Service.deleteICD9(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
