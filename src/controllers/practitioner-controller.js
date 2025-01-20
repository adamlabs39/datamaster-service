
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import PractitionerService from "../services/practitioner-service.js";

export default class PractitionerController {
  static async createPractitioner(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = {...req.body, faskes_uuid: req.author.faskesUuid};
      if (body.is_doctor) {
        const result = await PractitionerService.createPractitioner(body);
        res.status(201).json(result);
      } else {
        const result = await PractitionerService.createPractitionerNonDoctor(body);
        res.status(201).json(result);
      }
    } catch (error) {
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
      const faskes_uuid = req.author.faskesUuid ?? null;
      const result = await PractitionerService.getAllPractitioner(name, doctor, non_doctor, page, pageSize, faskes_uuid);
      res.status(200).json(result);
    } catch (error) {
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
      const limit = req.query.limit ?? 10;
      const offset = req.query.offset ?? 1;
      const search = req.query.search ?? null;
      const is_doctor = req.query.is_doctor ?? null;
      const faskes_uuid = req.author.faskesUuid ?? null;
      const order_by = req.query.order_by ?? "DESC";
      const result = await PractitionerService.getAllPractitionerAktif({limit, offset, search, is_doctor, faskes_uuid, order_by});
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
