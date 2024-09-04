import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import NameTarifKomponenService from "../services/name_tarif_komponen-service.js";

export default class NameTarifKomponenController {
  static async createNameTarifKomponen(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newNameTarifKomponen =
        await NameTarifKomponenService.createNameTarifKomponen(body);
      res.status(201).json(newNameTarifKomponen);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateNameTarifKomponen(req, res, nextFunction) {
    try {
      const updatedNameTarifKomponen =
        await NameTarifKomponenService.updateNameTarifKomponen(
          req.params.uuid,
          req.body
        );
      res.status(200).json(updatedNameTarifKomponen);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllNameTarifKomponen(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const nameTarifKomponenList =
          await NameTarifKomponenService.searchNameTarifKomponen(
            query,
            page,
            pageSize
          );
        res.status(200).json(nameTarifKomponenList);
      } else {
        const nameTarifKomponenList =
          await NameTarifKomponenService.getAllNameTarifKomponen(
            page,
            pageSize
          );
        res.status(200).json(nameTarifKomponenList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllNameTarifKomponenAktif(req, res, nextFunction) {
    try {
      const nameTarifKomponenList =
        await NameTarifKomponenService.getAllNameTarifKomponenAktif();
      res.status(200).json(nameTarifKomponenList);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async importNameTarifKomponen(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await NameTarifKomponenService.importNameTarifKomponen(
        req.file.path
      );
      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportNameTarifKomponen(req, res, nextFunction) {
    try {
      const data = await NameTarifKomponenService.exportNameTarifKomponen();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getNameTarifKomponenById(req, res, nextFunction) {
    try {
      const NameTarifKomponen =
        await NameTarifKomponenService.getNameTarifKomponenById(
          req.params.uuid
        );
      res.status(200).json(NameTarifKomponen);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteNameTarifKomponen(req, res, nextFunction) {
    try {
      const nameTarifKomponen =
        await NameTarifKomponenService.deleteNameTarifKomponen(req.params.uuid);
      res.status(200).json(nameTarifKomponen);
    } catch (error) {
      nextFunction(error);
    }
  }
}
