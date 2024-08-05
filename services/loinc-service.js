import LOINCRepository from "../repositories/loinc-repository.js";
import LOINCValidation from "../validations/loinc-validation.js";
import ZodValidator from "../validations/validator.js";

export default class LOINCService {
  // Create a new LOINC
  static async createLOINC(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LOINCValidation.CREATE,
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
      // Create a new LOINC
      const newLOINC = await LOINCRepository.addLOINC(data);
      return newLOINC;
    } catch (error) {
      throw new Error("Error while creating LOINC: " + error.message);
    }
  }

  // Update a LOINC by UUID
  static async updateLOINC(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LOINCValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing LOINC
      const updatedLOINC = await LOINCRepository.updateLOINC(uuid, data);
      return updatedLOINC;
    } catch (error) {
      throw new Error("Error while updating LOINC: " + error.message);
    }
  }

  // Get all LOINC
  static async getAllLOINC() {
    try {
      const loincList = await LOINCRepository.getAllLOINC();
      return loincList;
    } catch (error) {
      throw new Error("Error while retrieving LOINC: " + error.message);
    }
  }

  // Find a LOINC by UUID
  static async getLOINCById(uuid) {
    try {
      const loinc = await LOINCRepository.findLOINC(uuid);
      return loinc;
    } catch (error) {
      throw new Error("Error while finding LOINC: " + error.message);
    }
  }

  // Search a LOINC by Name
  static async searchLOINC(query) {
    try {
      const loinc = await LOINCRepository.searchLOINC(query);
      return loinc;
    } catch (error) {
      throw new Error("Error while deleting LOINC: " + error.message);
    }
  }

  // Delete a LOINC by UUID
  static async deleteLOINC(uuid) {
    try {
      const result = await LOINCRepository.deleteLOINC(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting LOINC: " + error.message);
    }
  }
}
