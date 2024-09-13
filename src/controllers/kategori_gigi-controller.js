import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import KategoriGigiService from "../services/kategori_gigi-service.js";

export default class KategoriGigiController {
  static async createKategoriGigi(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const result = await KategoriGigiService.createKategoriGigi(body);
      res.status(201).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async updateKategoriGigi(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.updateKategoriGigi(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllKategoriGigi(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const result = await KategoriGigiService.searchKategoriGigi(
          query,
          page,
          pageSize
        );
        res.status(200).json(result);
      } else {
        const result = await KategoriGigiService.getAllKategoriGigi(
          page,
          pageSize
        );
        res.status(200).json(result);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getKategoriGigiAktif(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.getAllKategoriGigiAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getKategoriGigiByUuid(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.getKategoriGigiByUuid(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importKategoriGigi(req, res, nextFunction) {
    res.status(500).json({ message: "Oh wait, under maintenance..." });
  }

  static async exportKategoriGigi(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.exportKategoriGigi();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteKategoriGigi(req, res, nextFunction) {
    try {
      const result = await KategoriGigiService.deleteKategoriGigi(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
