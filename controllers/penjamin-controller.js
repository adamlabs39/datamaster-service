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
      const page = req.query.page;
      const pageSize = req.query.pageSize;
      const query = req.query.name;

      if (query) {
        const penjaminList = await PenjaminService.searchPenjamin(
          query,
          page,
          pageSize
        );
        res.status(200).json(penjaminList);
      } else {
        const penjaminList = await PenjaminService.getAllPenjamin(
          page,
          pageSize
        );
        res.status(200).json(penjaminList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPenjaminAktif(req, res, nextFunction) {
    try {
      const penjaminList = await PenjaminService.getAllPenjaminAktif();
      res.status(200).json(penjaminList);
    } catch (error) {
      nextFunction(error);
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
