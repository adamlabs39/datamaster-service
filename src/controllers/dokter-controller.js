import DokterService from "../services/dokter-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class DokterController {
  static async createDokter(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };

      const newDokter = await DokterService.createDokter(body);
      res.status(201).json(newDokter);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateDokter(req, res, nextFunction) {
    try {
      console.log(req.body);
      const updatedDokter = await DokterService.updateDokter(
        req.params.uuid,
        req.body
      );

      console.log(updatedDokter);

      res.status(200).json(updatedDokter);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllDokter(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const dokterList = await DokterService.searchDokter(
          query,
          page,
          pageSize
        );
        res.status(200).json(dokterList);
      } else {
        const dokterList = await DokterService.getAllDokter(page, pageSize);
        res.status(200).json(dokterList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importDokter(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await DokterService.importDokter(req.file.path);

      deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      // Hapus file jika terjadi error
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportDokter(req, res, nextFunction) {
    try {
      const data = await DokterService.exportDokter();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllDokterAktif(req, res, nextFunction) {
    try {
      const dokterList = await DokterService.getAllDokterAktif();
      res.status(200).json(dokterList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getDokterById(req, res, nextFunction) {
    try {
      const dokter = await DokterService.getDokterById(req.params.uuid);
      res.status(200).json(dokter);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteDokter(req, res, nextFunction) {
    try {
      const dokter = await DokterService.deleteDokter(req.params.uuid);
      res.status(200).send(dokter);
    } catch (error) {
      nextFunction(error);
    }
  }
}
