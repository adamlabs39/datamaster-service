import ICD9Repository from "../repositories/icd9-repository.js";
import ICD9Validation from "../validations/icd9-validation.js";
import ZodValidator from "../validations/validator.js";

export default class ICD9Service {
  // Create a new ICD9
  static async createICD9(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(ICD9Validation.CREATE, data);

    if (validationResult.errors) {
      throw new Error(
        "Validation error: " +
          validationResult.errors[0].message +
          " or " +
          validationResult.errors[0].code
      );
    }

    try {
      // Create a new ICD9
      const newICD9 = await ICD9Repository.addICD9(data);
      return newICD9;
    } catch (error) {
      throw new Error("Error while creating ICD9: " + error.message);
    }
  }

  // Update a ICD9 by UUID
  static async updateICD9(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(ICD9Validation.UPDATE, data);
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing ICD9
      const updatedICD9 = await ICD9Repository.updateICD9(uuid, data);
      return updatedICD9;
    } catch (error) {
      throw new Error("Error while updating ICD9: " + error.message);
    }
  }

  // Get all ICD9
  static async getAllICD9() {
    try {
      const icd9List = await ICD9Repository.getAllICD9();
      return icd9List;
    } catch (error) {
      throw new Error("Error while retrieving ICD9: " + error.message);
    }
  }

  // Find a ICD9 by UUID
  static async getICD9ById(uuid) {
    try {
      const icd9 = await ICD9Repository.findICD9(uuid);
      return icd9;
    } catch (error) {
      throw new Error("Error while finding ICD9: " + error.message);
    }
  }

  // Search a ICD9 by Name
  static async searchICD9(query) {
    try {
      const icd9 = await ICD9Repository.searchICD9(query);
      return icd9;
    } catch (error) {
      throw new Error("Error while deleting ICD9: " + error.message);
    }
  }

  // Delete a ICD9 by UUID
  static async deleteICD9(uuid) {
    try {
      const result = await ICD9Repository.deleteICD9(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting ICD9: " + error.message);
    }
  }
}
