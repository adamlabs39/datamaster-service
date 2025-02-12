import TarifService from "../services/tarif-service.js";
import deleteFile from "../helpers/delete-file.js";
import { validateExcel } from "../helpers/helper.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse } from "../helpers/generate-message.js";

export default class TarifController {
  static async createTarif(req, res, nextFunction) {
    try {
      const body = { ...req.body, faskes_uuid: req.author.faskesUuid };
      let result = null;
      if (body.jenis_tarif == "Tindakan") {
        result = await TarifService.createTarifTindakan(body);
      } else if(body.jenis_tarif === "Ruangan") {
        result = await TarifService.createTarifRuangan(body);
      }
      else {
        throw new HttpException(
          generateErrorResponse("Gagal", "badrequest", "jenis tarif tidak valid"), HttpStatus.BAD_REQUEST
        )
      }
      res.status(201).json(result);
    } catch (error) {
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
        result = await TarifService.updateTarifRuangan(
          req.params.uuid,
          req.body
        );
      }

      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllTarif(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const name = req.query.name || null;
      const jenis = req.query.jenis;
      const unit = req.query.unit;
      const penjamin = req.query.penjamin;
      const faskes_uuid = req.author.faskesUuid;
      const order_by = req.query.order_by || "DESC"
      console.log(faskes_uuid)
      const tarifList = await TarifService.getAllTarif({page, pageSize, name, jenis, unit, penjamin, faskes_uuid, order_by});
      res.status(200).json(tarifList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllTarifAktif(req, res, nextFunction) {
    try {
      const tarifList = await TarifService.getAllTarifAktif(req.author.faskesUuid);
      res.status(200).json(tarifList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importTarif(req, res, nextFunction) {
    try {
      validateExcel(req.file);
      const result = await TarifService.importTarif(req.file.path, req.author.faskesUuid);

      res
        .status(200)
        .json({ result });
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
