import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import PractitionerService from "../services/practitioner-service.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
  messageErrorOnlyExcel,
} from "../validations/message-validation-error.js";
import path from "path";
import BadRequestException from "../errors/bad_request-exception.js";

export default class PractitionerController {
  static async createPractitioner(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      if (body.is_doctor) {
        const result = await PractitionerService.createPractitioner(body);
        res.status(201).json(result);
      } else {
        const result = await PractitionerService.createPractitionerNonDoctor(
          body
        );
        res.status(201).json(result);
      }
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async updatePractitioner(req, res, nextFunction) {
    try {
      const uuid = req.params.uuid;
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = {
        ...req.body,
        faskes_uuid: faskes_uuid_dummy,
      };

      if (body.is_doctor) {
        const result = await PractitionerService.updatePractitioner(uuid, body);
        res.status(200).json(result);
      }
      if (!body.is_doctor) {
        const result = await PractitionerService.updatePractitionerNonDokter(
          uuid,
          body
        );
        res.status(200).json(result);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPractitioner(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;
      const doctor = req.query.doctor;
      const non_doctor = req.query.non_doctor;

      const result = await PractitionerService.getAllPractitioner(
        name,
        doctor,
        non_doctor,
        page,
        pageSize
      );
      res.status(200).json(result);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async importPractitioner(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound
        );
      }

      const ext = path.extname(req.file.originalname).toLowerCase();
      if (ext !== ".xls" && ext !== ".xlsx") {
        throw new BadRequestException(
          messageErrorImport,
          messageErrorOnlyExcel
        );
      }

      const result = await PractitionerService.importPractitioner(
        req.author.faskesUuid ?? faskes_uuid_dummy,
        req.file.path
      );

      await deleteFile(req.file.path);
      res.status(200).json(result);
    } catch (error) {
      console.log(error);
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportPractitioner(req, res, nextFunction) {
    try {
      const result = await PractitionerService.exportPractitioner();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPractitionerAktif(req, res, nextFunction) {
    try {
      const result = await PractitionerService.getAllPractitionerAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPractitionerById(req, res, nextFunction) {
    try {
      const result = await PractitionerService.getPractitionerById(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deletePractitioner(req, res, nextFunction) {
    try {
      const result = await PractitionerService.deletePractitioner(
        req.params.uuid
      );
      res.status(200).send(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
