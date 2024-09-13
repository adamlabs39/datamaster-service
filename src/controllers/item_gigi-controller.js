import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import ItemGigiService from "../services/item_gigi-service.js";

export default class ItemGigiController {
  static async createItemGigi(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const result = await ItemGigiService.createItemGigi(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateItemGigi(req, res, nextFunction) {
    try {
      const result = await ItemGigiService.updateItemGigi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllItemGigi(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      const result = await ItemGigiService.getAllItemGigi(
        query,
        page,
        pageSize
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getItemGigiAktif(req, res, nextFunction) {
    try {
      const result = await ItemGigiService.getAllItemGigiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getItemGigiByUuid(req, res, nextFunction) {
    try {
      const result = await ItemGigiService.getItemGigiByUuid(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importItemGigi(req, res, nextFunction) {
    res.status(500).json({ message: "Oh wait, under maintenance..." });
  }

  static async exportItemGigi(req, res, nextFunction) {
    try {
      const result = await ItemGigiService.exportItemGigi();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteItemGigi(req, res, nextFunction) {
    try {
      const result = await ItemGigiService.deleteItemGigi(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
