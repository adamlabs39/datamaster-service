import FaskesValidation from "../validations/faskes-validation.js";
import FaskesRepository from "../repositories/faskes-repository.js"; // Sesuaikan path ini dengan lokasi repository Anda
import ZodValidator from "../validations/validator.js";

export default class FaskesService {
  // Create a new Faskes
  static async createFaskes(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      FaskesValidation.CREATE,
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
      // Create a new Faskes
      const newFaskes = await FaskesRepository.addFaskes(data);
      return newFaskes;
    } catch (error) {
      throw new Error("Error while creating Faskes: " + error.message);
    }
  }

  // Update a Faskes by UUID
  static async updateFaskes(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      FaskesValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Faskes
      const updatedFaskes = await FaskesRepository.updateFaskes(uuid, data);
      return updatedFaskes;
    } catch (error) {
      throw new Error("Error while updating Faskes: " + error.message);
    }
  }

  // Get all Faskes
  static async getAllFaskes() {
    try {
      const faskesList = await FaskesRepository.getAllFaskes();
      return faskesList;
    } catch (error) {
      throw new Error("Error while retrieving Faskes: " + error.message);
    }
  }

  // Find a Faskes by UUID
  static async getFaskesById(uuid) {
    try {
      const faskes = await FaskesRepository.findFaskes(uuid);
      return faskes;
    } catch (error) {
      throw new Error("Error while finding Faskes: " + error.message);
    }
  }

  // Search a Faskes by Name
  static async searchFaskes(query) {
    try {
      const Faskes = await FaskesRepository.searchFaskes(query);
      return Faskes;
    } catch (error) {
      throw new Error("Error while deleting Faskes: " + error.message);
    }
  }

  // Delete a Faskes by UUID
  static async deleteFaskes(uuid) {
    try {
      const result = await FaskesRepository.deleteFaskes(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting Faskes: " + error.message);
    }
  }
}
