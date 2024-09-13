import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import OklusiGigiService from "../services/oklusi_gigi-service.js";

export default class OklusiGigiController {
  static async createOklusiGigi(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const result = await OklusiGigiService.createOklusiGigi(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateOklusiGigi(req, res, nextFunction) {
    try {
      const result = await OklusiGigiService.updateOklusiGigi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllOklusiGigi(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const result = await OklusiGigiService.searchOklusiGigi(
          query,
          page,
          pageSize
        );
        res.status(200).json(result);
      } else {
        const result = await OklusiGigiService.getAllOklusiGigi(page, pageSize);
        res.status(200).json(result);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getOklusiGigiAktif(req, res, nextFunction) {
    try {
      const result = await OklusiGigiService.getAllOklusiGigiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getOklusiGigiByUuid(req, res, nextFunction) {
    try {
      const result = await OklusiGigiService.getOklusiGigiByUuid(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importOklusiGigi(req, res, nextFunction) {
    res.status(500).json({ message: "Oh wait, under maintenance..." });
  }

  static async exportOklusiGigi(req, res, nextFunction) {
    try {
      const result = await OklusiGigiService.exportOklusiGigi();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteOklusiGigi(req, res, nextFunction) {
    try {
      const result = await OklusiGigiService.deleteOklusiGigi(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
