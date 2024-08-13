import DiagnosisService from "../services/diagnosis-service.js";
import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class DiagnosisController {
  static async createDiagnosis(req, res, nextFunction) {
    try {
      const newDiagnosis = await DiagnosisService.createDiagnosis(req.body);
      res.status(201).json(newDiagnosis);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateDiagnosis(req, res, nextFunction) {
    try {
      const updatedDiagnosis = await DiagnosisService.updateDiagnosis(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedDiagnosis);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllDiagnosis(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const query = req.query.name;

      if (query) {
        const diagnosisList = await DiagnosisService.searchDiagnosis(
          query,
          page,
          pageSize
        );
        res.status(200).json(diagnosisList);
      } else {
        const diagnosisList = await DiagnosisService.getAllDiagnosis(
          page,
          pageSize
        );
        res.status(200).json(diagnosisList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllDiagnosisAktif(req, res, nextFunction) {
    try {
      const diagnosisList = await DiagnosisService.getAllDiagnosisAktif();
      res.status(200).json(diagnosisList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importDiagnosis(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await DiagnosisService.importDiagnosis(req.file.path);

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportDiagnosis(req, res, nextFunction) {
    try {
      const data = await DiagnosisService.exportDiagnosis();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getDiagnosisById(req, res, nextFunction) {
    try {
      const diagnosis = await DiagnosisService.getDiagnosisById(
        req.params.uuid
      );
      res.status(200).json(diagnosis);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async searchDiagnosis(req, res, nextFunction) {
    try {
      const query = req.query.name;
      const diagnosis = await DiagnosisService.searchDiagnosis(query);
      res.status(200).json(diagnosis);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteDiagnosis(req, res, nextFunction) {
    try {
      const diagnosis = await DiagnosisService.deleteDiagnosis(req.params.uuid);
      res.status(200).json(diagnosis);
    } catch (error) {
      nextFunction(error);
    }
  }
}
