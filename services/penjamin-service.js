import PenjaminRepository from "../repositories/penjamin-repository.js";
import PenjaminValidation from "../validations/penjamin-validation.js";
import ZodValidator from "../validations/validator.js";

export default class PenjaminService {
  // Create a new Penjamin
  static async createPenjamin(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      PenjaminValidation.CREATE,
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
      // Create a new Penjamin
      const newPenjamin = await PenjaminRepository.addPenjamin(data);
      return newPenjamin;
    } catch (error) {
      throw new Error("Error while creating penjamin: " + error.message);
    }
  }

  // Update a Penjamin by UUID
  static async updatePenjamin(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      PenjaminValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Penjamin
      const updatedPenjamin = await PenjaminRepository.updatePenjamin(
        uuid,
        data
      );
      return updatedPenjamin;
    } catch (error) {
      throw new Error("Error while updating penjamin: " + error.message);
    }
  }

  // Get all Penjamin
  static async getAllPenjamin() {
    try {
      const penjaminList = await PenjaminRepository.getAllPenjamin();
      return penjaminList;
    } catch (error) {
      throw new Error("Error while retrieving penjamin: " + error.message);
    }
  }

  // Find a Penjamin by UUID
  static async getPenjaminById(uuid) {
    try {
      const penjamin = await PenjaminRepository.findPenjamin(uuid);
      return penjamin;
    } catch (error) {
      throw new Error("Error while finding penjamin: " + error.message);
    }
  }

  // Search a Penjamin by Name
  static async searchPenjamin(query) {
    try {
      const penjamin = await PenjaminRepository.searchPenjamin(query);
      return penjamin;
    } catch (error) {
      throw new Error("Error while deleting Penjamin: " + error.message);
    }
  }

  // Delete a Penjamin by UUID
  static async deletePenjamin(uuid) {
    try {
      const result = await PenjaminRepository.deletePenjamin(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting penjamin: " + error.message);
    }
  }
}
