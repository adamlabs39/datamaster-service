import NotFoundException from "../errors/notfound-exception.js";
import deleteFile from "../helpers/delete-file.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import AntrianPoliService from "../services/antrian_poli-service.js";

export default class AntrianPoliController {
  static async createAntrianPoli(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newAntrianPoli = await AntrianPoliService.createAntrianPoli(body);

      res.status(201).json(newAntrianPoli);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateAntrianPoli(req, res, nextFunction) {
    try {
      const updatedAntrianPoli = await AntrianPoliService.updateAntrianPoli(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedAntrianPoli);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllAntrianPoli(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      // const query = req.query.name;

      // if (query) {
      //   const antrianPoliList = await AntrianPoliService.searchAntrianPoli(
      //     query,
      //     page,
      //     pageSize
      //   );
      //   res.status(200).json(antrianPoliList);
      // } else {
      const antrianPoliList = await AntrianPoliService.getAllAntrianPoli(
        page,
        pageSize
      );
      res.status(200).json(antrianPoliList);
      // }
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async importAntrianPoli(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await AntrianPoliService.importAntrianPoli(req.file.path);

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportAntrianPoli(req, res, nextFunction) {
    try {
      const data = await AntrianPoliService.exportAntrianPoli();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllAntrianPoliAktif(req, res, nextFunction) {
    try {
      const antrianPoliList = await AntrianPoliService.getAllAntrianPoliAktif();
      res.status(200).json(antrianPoliList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAntrianPoliById(req, res, nextFunction) {
    try {
      const antrianPoli = await AntrianPoliService.getAntrianPoliById(
        req.params.uuid
      );
      res.status(200).json(antrianPoli);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteAntrianPoli(req, res, nextFunction) {
    try {
      const antrianPoli = await AntrianPoliService.deleteAntrianPoli(
        req.params.uuid
      );
      res.status(200).json(antrianPoli);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async restoreAntrianPoli(req, res, nextFunction) {
    try {
      await AntrianPoliService.restoreAntrianPoli(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      nextFunction(error);
    }
  }
}
