import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import PractitionerService from "../services/practitioner-service.js";
import fs from "fs/promises";

export default class PractitionerController {
  static async createPractitioner(req, res, nextFunction) {
    try {
      let fileBuffer = null;
      if (req.file || req.file.path) {
        fileBuffer = await fs.readFile(req.file.path);
      }
      // const faskes_uuid = res.locals.jwtData.faskesUuid;

      const body = {
        ...req.body,
        file_sign: fileBuffer,
        faskes_uuid: faskes_uuid_dummy,
      };
      // console.log(body.file_sign);
      const newPractitioner = await PractitionerService.createPractitioner(
        body
      );

      if (req.file || req.file.path) {
        await deleteFile(req.file.path);
      }
      res.status(201).json(newPractitioner);
    } catch (error) {
      console.log(error);
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async updatePractitioner(req, res, nextFunction) {
    try {
      const updatedPractitioner = await PractitionerService.updatePractitioner(
        req.params.uuid,
        req.body
      );

      res.status(200).json(updatedPractitioner);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPractitioner(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const practitionerList = await PractitionerService.searchPractitioner(
          query,
          page,
          pageSize
        );
        res.status(200).json(practitionerList);
      } else {
        const practitionerList = await PractitionerService.getAllPractitioner(
          page,
          pageSize
        );
        res.status(200).json(practitionerList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importPractitioner(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request");
      }

      const result = await PractitionerService.importPractitioner(
        req.file.path
      );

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

  static async exportPractitioner(req, res, nextFunction) {
    try {
      const data = await PractitionerService.exportPractitioner();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllPractitionerAktif(req, res, nextFunction) {
    try {
      const practitionerList =
        await PractitionerService.getAllPractitionerAktif();
      res.status(200).json(practitionerList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getPractitionerById(req, res, nextFunction) {
    try {
      const practitioner = await PractitionerService.getPractitionerById(
        req.params.uuid
      );
      res.status(200).json(practitioner);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deletePractitioner(req, res, nextFunction) {
    try {
      const practitioner = await PractitionerService.deletePractitioner(
        req.params.uuid
      );
      res.status(200).send(practitioner);
    } catch (error) {
      nextFunction(error);
    }
  }
}
