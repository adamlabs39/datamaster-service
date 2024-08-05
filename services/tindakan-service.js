import TindakanRepository from "../repositories/tindakan-repository.js";
import TindakanValidation from "../validations/tindakan-validation.js";
import ZodValidator from "../validations/validator.js";

export default class TindakanService {
  // Create a new Tindakan
  static async createTindakan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TindakanValidation.CREATE,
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
      // Create a new Tindakan
      const newTindakan = await TindakanRepository.addTindakan(data);
      return newTindakan;
    } catch (error) {
      throw new Error("Error while creating Tindakan: " + error.message);
    }
  }

  // Update a Tindakan by UUID
  static async updateTindakan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TindakanValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Tindakan
      const updatedTindakan = await TindakanRepository.updateTindakan(
        uuid,
        data
      );
      return updatedTindakan;
    } catch (error) {
      throw new Error("Error while updating Tindakan: " + error.message);
    }
  }

  // Get all Tindakan
  static async getAllTindakan() {
    try {
      const tindakanList = await TindakanRepository.getAllTindakan();
      return tindakanList;
    } catch (error) {
      throw new Error("Error while retrieving Tindakan: " + error.message);
    }
  }

  // Find a Tindakan by UUID
  static async getTindakanById(uuid) {
    try {
      const tindakan = await TindakanRepository.findTindakan(uuid);
      return tindakan;
    } catch (error) {
      throw new Error("Error while finding Tindakan: " + error.message);
    }
  }

  static async searchTindakan(query) {
    try {
      const tindakan = await TindakanRepository.searchTindakan(query);
      return tindakan;
    } catch (error) {
      throw new Error("Error while searching Tindakan: " + error.message);
    }
  }

  // Delete a Tindakan by UUID
  static async deleteTindakan(uuid) {
    try {
      const result = await TindakanRepository.deleteTindakan(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting Tindakan: " + error.message);
    }
  }
}
