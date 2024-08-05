import DiagnosisRepository from "../repositories/diagnosis-repository.js";
import DiagnosisValidation from "../validations/diagnosis-validation.js";
import ZodValidator from "../validations/validator.js";

export default class DiagnosisService {
  // Create a new Diagnosis
  static async createDiagnosis(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new Error(
        "Validation error: " +
          validationResult.errors[0].message +
          " or " +
          validationResult.errors[0].code
      );
    }

    try {
      // Create a new Diagnosis
      const newDiagnosis = await DiagnosisRepository.addDiagnosis(data);
      return newDiagnosis;
    } catch (error) {
      throw new Error("Error while creating diagnosis: " + error.message);
    }
  }

  // Update a Diagnosis by UUID
  static async updateDiagnosis(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Diagnosis
      const updatedDiagnosis = await DiagnosisRepository.updateDiagnosis(
        uuid,
        data
      );
      return updatedDiagnosis;
    } catch (error) {
      throw new Error("Error while updating diagnosis: " + error.message);
    }
  }

  // Get all Diagnosis
  static async getAllDiagnosis() {
    try {
      const diagnosisList = await DiagnosisRepository.getAllDiagnosis();
      return diagnosisList;
    } catch (error) {
      throw new Error("Error while retrieving diagnosis: " + error.message);
    }
  }

  // Find a Diagnosis by UUID
  static async getDiagnosisById(uuid) {
    try {
      const diagnosis = await DiagnosisRepository.findDiagnosis(uuid);
      return diagnosis;
    } catch (error) {
      throw new Error("Error while finding diagnosis: " + error.message);
    }
  }

  // Delete a Diagnosis by UUID
  static async searchDiagnosis(query) {
    try {
      const diagnosis = await DiagnosisRepository.searchDiagnosis(query);
      return diagnosis;
    } catch (error) {
      throw new Error("Error while deleting diagnosis: " + error.message);
    }
  }

  // Delete a Diagnosis by UUID
  static async deleteDiagnosis(uuid) {
    try {
      const result = await DiagnosisRepository.deleteDiagnosis(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting diagnosis: " + error.message);
    }
  }
}
