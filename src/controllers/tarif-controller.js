import TarifService from "../services/tarif-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class TarifController {
  static async createTarif(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      let result = null;
      if (body.jenis_tarif == "Tindakan") {
        result = await TarifService.createTarifTindakan(body);
      } else {
        result = await TarifService.createTarifRuangan(body);
      }
      res.status(201).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async updateTarif(req, res, nextFunction) {
    try {
      const body = req.body;
      let result = null;
      if (body.jenis_tarif == "Tindakan") {
        result = await TarifService.updateTarifTindakan(
          req.params.uuid,
          req.body
        );
      } else {
        result = await TarifService.updateTarifTindakan(
          req.params.uuid,
          req.body
        );
      }

      res.status(200).json(result);
    } catch (error) {
      console.log("Error update: ", error);
      nextFunction(error);
    }
  }

  static async getAllTarif(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const name = req.query.name;
      const jenis = req.query.jenis;
      const unit = req.query.unit;
      const penjamin = req.query.penjamin;

      const tarifList = await TarifService.getAllTarif(
        page,
        pageSize,
        name,
        jenis,
        unit,
        penjamin
      );
      res.status(200).json(tarifList);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async getAllTarifAktif(req, res, nextFunction) {
    try {
      const tarifList = await TarifService.getAllTarifAktif();
      res.status(200).json(tarifList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importTarif(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await TarifService.importTarif(req.file.path);
      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportTarif(req, res, nextFunction) {
    try {
      const data = await TarifService.exportTarif();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getTarifById(req, res, nextFunction) {
    try {
      const tarif = await TarifService.getTarifById(req.params.uuid);
      res.status(200).json(tarif);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async deleteTarif(req, res, nextFunction) {
    try {
      const tarif = await TarifService.deleteTarif(req.params.uuid);
      res.status(200).send(tarif);
    } catch (error) {
      nextFunction(error);
    }
  }
}
