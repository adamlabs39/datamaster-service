import PenjaminService from "../services/penjamin-service.js";

export default class PenjaminController {
  static async createPenjamin(req, res, nextFunction) {
    try {
      const newPenjamin = await PenjaminService.createPenjamin(req.body);
      res.status(201).json(newPenjamin);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updatePenjamin(req, res, nextFunction) {
    try {
      const updatedPenjamin = await PenjaminService.updatePenjamin(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedPenjamin);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPenjamin(req, res, nextFunction) {
    try {
      const query = req.query.name;

      if (query) {
        const penjaminList = await PenjaminService.searchPenjamin(query);
        res.status(200).json(penjaminList);
      } else {
        const penjaminList = await PenjaminService.getAllPenjamin();
        nextFunction(error);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getPenjaminById(req, res, nextFunction) {
    try {
      const penjamin = await PenjaminService.getPenjaminById(req.params.uuid);
      res.status(200).json(penjamin);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deletePenjamin(req, res, nextFunction) {
    try {
      const penjamin = await PenjaminService.deletePenjamin(req.params.uuid);
      res.status(200).send(penjamin);
    } catch (error) {
      nextFunction(error);
    }
  }
}
