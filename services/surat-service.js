import SuratRepository from "../repositories/surat-repository.js";
import SuratValidation from "../validations/surat-validation.js";
import ZodValidator from "../validations/validator.js";

export default class SuratService {
  // Create a new Surat
  static async createSurat(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SuratValidation.CREATE,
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
      // Create a new Surat
      const newSurat = await SuratRepository.addSurat(data);
      return newSurat;
    } catch (error) {
      throw new Error("Error while creating Surat: " + error.message);
    }
  }

  // Update a Surat by UUID
  static async updateSurat(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SuratValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Surat
      const updatedSurat = await SuratRepository.updateSurat(uuid, data);
      return updatedSurat;
    } catch (error) {
      throw new Error("Error while updating Surat: " + error.message);
    }
  }

  // Get all Surat
  static async getAllSurat() {
    try {
      const suratList = await SuratRepository.getAllSurat();
      return suratList;
    } catch (error) {
      throw new Error("Error while retrieving Surat: " + error.message);
    }
  }

  // Find a Surat by UUID
  static async getSuratById(uuid) {
    try {
      const surat = await SuratRepository.findSurat(uuid);
      return surat;
    } catch (error) {
      throw new Error("Error while finding Surat: " + error.message);
    }
  }

  static async searchSurat(query) {
    try {
      const surat = await SuratRepository.searchSurat(query);
      return surat;
    } catch (error) {
      throw new Error("Error while searching Surat: " + error.message);
    }
  }

  // Delete a Surat by UUID
  static async deleteSurat(uuid) {
    try {
      const result = await SuratRepository.deleteSurat(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting Surat: " + error.message);
    }
  }
}
