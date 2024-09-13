import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import GigiService from "../services/gigi-service.js";

export default class GigiController {
  static async createGigi(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const result = await GigiService.createGigi(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateGigi(req, res, nextFunction) {
    try {
      const result = await GigiService.updateGigi(req.params.uuid, req.body);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllGigi(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const result = await GigiService.searchGigi(query, page, pageSize);
        res.status(200).json(result);
      } else {
        const result = await GigiService.getAllGigi(page, pageSize);
        res.status(200).json(result);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getGigiAktif(req, res, nextFunction) {
    try {
      const result = await GigiService.getAllGigiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getGigiByUuid(req, res, nextFunction) {
    try {
      const result = await GigiService.getGigiByUuid(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importGigi(req, res, nextFunction) {
    res.status(500).json({ message: "Oh wait, under maintenance..." });
  }

  static async exportGigi(req, res, nextFunction) {
    try {
      const result = await GigiService.exportGigi();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteGigi(req, res, nextFunction) {
    try {
      const result = await GigiService.deleteGigi(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
