import TindakanService from "../services/tindakan-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class TindakanController {
  static async createTindakan(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newTindakan = await TindakanService.createTindakan(body);
      res.status(201).json(newTindakan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateTindakan(req, res, nextFunction) {
    try {
      const updatedTindakan = await TindakanService.updateTindakan(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedTindakan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllTindakan(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const tindakanList = await TindakanService.searchTindakan(
          query,
          page,
          pageSize
        );
        res.status(200).json(tindakanList);
      } else {
        const tindakanList = await TindakanService.getAllTindakan(
          page,
          pageSize
        );
        res.status(200).json(tindakanList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }
  static async getAllTindakanAktif(req, res, nextFunction) {
    try {
      const tindakanList = await TindakanService.getAllTindakanAktif();
      res.status(200).json(tindakanList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importTindakan(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await TindakanService.importTindakan(req.file.path);
      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportTindakan(req, res, nextFunction) {
    try {
      const data = await TindakanService.exportTindakan();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getTindakanById(req, res, nextFunction) {
    try {
      const tindakan = await TindakanService.getTindakanById(req.params.uuid);
      res.status(200).json(tindakan);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteTindakan(req, res, nextFunction) {
    try {
      const tindakan = await TindakanService.deleteTindakan(req.params.uuid);
      res.status(200).send(tindakan);
    } catch (error) {
      nextFunction(error);
    }
  }
}
