import FaskesService from "../services/faskes-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
  messageErrorOnlyExcel,
} from "../validations/message-validation-error.js";
import path from "path";
import BadRequestException from "../errors/bad_request-exception.js";
import { log } from "console";

export default class FaskesController {
  static async createFaskes(req, res, nextFunction) {
    try {
      const result = await FaskesService.createFaskes(req.body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateFaskes(req, res, nextFunction) {
    try {
      const result = await FaskesService.updateFaskes(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllFaskes(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;

      const result = await FaskesService.getAllFaskes(name, page, pageSize);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importFaskes(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound,
          404
        );
      }
      const ext = path.extname(req.file.originalname).toLowerCase();

      if (ext !== ".xls" && ext !== ".xlsx") {
        throw new BadRequestException(
          messageErrorImport,
          messageErrorOnlyExcel
        );
      }

      const result = await FaskesService.importFaskes(req.file.path);

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportFaskes(req, res, nextFunction) {
    try {
      const result = await FaskesService.exportFaskes();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllFaskesAktif(req, res, nextFunction) {
    try {
      const result = await FaskesService.getAllFaskesAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getFaskesById(req, res, nextFunction) {
    try {
      const result = await FaskesService.getFaskesById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteFaskes(req, res, nextFunction) {
    try {
      const result = await FaskesService.deleteFaskes(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async restoreFaskes(req, res, nextFunction) {
    try {
      await FaskesService.restoreFaskes(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      nextFunction(error);
    }
  }

  /**
   * 
   * @param {Request} request 
   * @param {Response} response 
   * @param {nextFunction} nextFunction 
   */
  static async findAllFaskesIncludeAddressAndPoli(request, response, nextFunction){
    try{
      const page = request.query.page === undefined ? 1 : request.query.page;
      const pageSize = request.query.page_size === undefined ? 10 : request.query.page_size;
      const orderBy = request.query.order_by === undefined ? "ASC" : request.query.order_by;
      const result = await FaskesService.findAllFaskesIncludeAddressAndPoli(page, pageSize, orderBy);
      response.status(200).json(result);
    }catch(error){
      nextFunction(error);
    }
  }

  static async getAllForPatient(request, response, nextFunction){
    try{
      // TODO : STILL STATIC
      const result = {
        message: "Berhasil menampilkan semua faskes",
        payload: [
          {
            "uuid" : "048ba575-618d-5a13-9c9a-d483917e41c0",
            "name" : "RSUD Dr. Soetomo",
            "distance" : 1.2,
            "address" : "Jl. Mayjen Prof. Dr. Moestopo No.6-8, Airlangga, Kec. Gubeng, Kota SBY, Jawa Timur 60286",
            "phone" : "031 5501077",
          },
          {
            "uuid" : "048ba575-618d-5a13-9c9a-d483917e41c0",
            "name" : "RSUD dokter mahen",
            "distance" : 1.2,
            "address" : "Jl. Mayjen Prof. Dr. Moestopo No.6-8, Airlangga, Kec. Gubeng, Kota SBY, Jawa Timur 60286",
            "phone" : "082 13225 2488",
            "image" : "https://upload.wikimedia.org/wikipedia/id/a/a9/Rsudrsoetomo1.jpg"
          }
        ],
      }
      response.status(200).json(result);
    }catch(error){
      nextFunction(error);
    }
  }

  static getDetailForPatient(request, response, nextFunction){
    try{
      // TODO : STILL STATIC
      const result = {
        message : "berhasil mendapatkan data",
        payload : {
          "uuid" : "048ba575-618d-5a13-9c9a-d483917e41c0",
          "name" : "RSUD Dr. Soetomo",
          "distance" : 1.2,
          "address" : "Jl. Mayjen Prof. Dr. Moestopo No.6-8, Airlangga, Kec. Gubeng, Kota SBY, Jawa Timur 60286",
          "phone" : "031 5501077",
          "maps_url" : "https://g.co/kgs/gdopY9L",
          "image" : "https://upload.wikimedia.org/wikipedia/id/a/a9/Rsudrsoetomo1.jpg",
          "poli" : [
            {
              "name" : "Poli Anak",
            },
            {
              "name" : "Poli Gigi",
            },
            {
              "name" : "Poli Mata",
            }
          ]
        }
      }
      response.status(200).json(result);
    }catch(error){
      nextFunction(error);
    }
  }
}
