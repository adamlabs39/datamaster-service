import DiagnosisService from "../services/diagnosis-service.js";

export default class DiagnosisController {
  static async createDiagnosis(req, res) {
    try {
      const newDiagnosis = await DiagnosisService.createDiagnosis(req.body);
      res.status(201).json(newDiagnosis);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateDiagnosis(req, res) {
    try {
      const updatedDiagnosis = await DiagnosisService.updateDiagnosis(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedDiagnosis);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllDiagnosis(req, res) {
    try {
      const query = req.query.name;
      
      if (query) {
        const diagnosisList = await DiagnosisService.searchDiagnosis(query);
        res.status(200).json(diagnosisList);
      } else {
        const diagnosisList = await DiagnosisService.getAllDiagnosis();
        res.status(200).json(diagnosisList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getDiagnosisById(req, res) {
    try {
      const diagnosis = await DiagnosisService.getDiagnosisById(
        req.params.uuid
      );
      res.status(200).json(diagnosis);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async searchDiagnosis(req, res) {
    try {
      const query = req.query.name; // Mengambil query dari parameter URL
      const diagnosis = await DiagnosisService.searchDiagnosis(query); // Memanggil fungsi searchDiagnosis dari DiagnosisService
      res.status(200).json(diagnosis); // Mengembalikan hasil pencarian dengan status 200 (OK)
    } catch (error) {
      res.status(404).json({ error: error.message }); // Mengembalikan error dengan status 404 (Not Found)
    }
  }

  static async deleteDiagnosis(req, res) {
    try {
      await DiagnosisService.deleteDiagnosis(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
