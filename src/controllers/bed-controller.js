import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import BedService from "../services/bed-service.js";

export default class BedController {
  static async createBed(req, res, nextFunction) {
    try {
      const newBed = await BedService.createBed(req.body);
      res.status(201).json(newBed);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateBed(req, res, nextFunction) {
    try {
      const updatedBed = await BedService.updateBed(req.params.uuid, req.body);
      res.status(200).json(updatedBed);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllBed(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const bedList = await BedService.searchBed(query, page, pageSize);
        res.status(200).json(bedList);
      } else {
        const bedList = await BedService.getAllBed(page, pageSize);
        res.status(200).json(bedList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllBedAktif(req, res, nextFunction) {
    try {
      const bedList = await BedService.getAllBedAktif();
      res.status(200).json(bedList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importBed(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await BedService.importBed(req.file.path);

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      // console.log(error);
      nextFunction(error);
    }
  }

  static async exportBed(req, res, nextFunction) {
    try {
      const data = await BedService.exportBed();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getBedById(req, res, nextFunction) {
    try {
      const bed = await BedService.getBedById(req.params.uuid);
      res.status(200).json(bed);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async searchBed(req, res, nextFunction) {
    try {
      const query = req.query.name;
      const bed = await BedService.searchBed(query);
      res.status(200).json(bed);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteBed(req, res, nextFunction) {
    try {
      const bed = await BedService.deleteBed(req.params.uuid);
      res.status(200).json(bed);
    } catch (error) {
      nextFunction(error);
    }
  }
}
