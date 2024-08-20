import SuratService from "../services/surat-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class SuratController {
  static async createSurat(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newSurat = await SuratService.createSurat(body);
      res.status(201).json(newSurat);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateSurat(req, res, nextFunction) {
    try {
      const updatedSurat = await SuratService.updateSurat(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedSurat);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSurat(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const suratList = await SuratService.searchSurat(query, page, pageSize);
        res.status(200).json(suratList);
      } else {
        const suratList = await SuratService.getAllSurat(page, pageSize);
        res.status(200).json(suratList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllSuratAktif(req, res, nextFunction) {
    try {
      const suratList = await SuratService.getAllSuratAktif();
      res.status(200).json(suratList);
    } catch (error) {
      nextFunction(error);
    }
  }
  static async importSurat(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        // Kembalikan pesan error jika file tidak ditemukan
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await SuratService.importSurat(req.file.path);
      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      // console.log(req);
      nextFunction(error);
    }
  }

  static async exportSurat(req, res, nextFunction) {
    try {
      const data = await SuratService.exportSurat();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getSuratById(req, res, nextFunction) {
    try {
      const surat = await SuratService.getSuratById(req.params.uuid);
      res.status(200).json(surat);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteSurat(req, res, nextFunction) {
    try {
      const surat = await SuratService.deleteSurat(req.params.uuid);
      res.status(200).send(surat);
    } catch (error) {
      nextFunction(error);
    }
  }
}
