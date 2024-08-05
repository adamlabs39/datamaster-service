import RuanganRepository from "../repositories/ruangan-repository.js";
import RuanganValidation from "../validations/ruangan-validation.js";
import ZodValidator from "../validations/validator.js";

export default class RuanganService {
  // Create a new Ruangan
  static async createRuangan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.CREATE,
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
      // Create a new Ruangan
      const newRuangan = await RuanganRepository.addRuangan(data);
      return newRuangan;
    } catch (error) {
      throw new Error("Error while creating Ruangan: " + error.message);
    }
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Ruangan
      const updatedRuangan = await RuanganRepository.updateRuangan(uuid, data);
      return updatedRuangan;
    } catch (error) {
      throw new Error("Error while updating Ruangan: " + error.message);
    }
  }

  // Get all Ruangan
  static async getAllRuangan() {
    try {
      const ruanganList = await RuanganRepository.getAllRuangan();
      return ruanganList;
    } catch (error) {
      throw new Error("Error while retrieving Ruangan: " + error.message);
    }
  }

  // Find a Ruangan by UUID
  static async getRuanganById(uuid) {
    try {
      const ruangan = await RuanganRepository.findRuangan(uuid);
      return ruangan;
    } catch (error) {
      throw new Error("Error while finding Ruangan: " + error.message);
    }
  }

  // Search a Ruangan by Name
  static async searchRuangan(query) {
    try {
      const ruangan = await RuanganRepository.searchRuangan(query);
      return ruangan;
    } catch (error) {
      throw new Error("Error while deleting Ruangan: " + error.message);
    }
  }

  // Delete a Ruangan by UUID
  static async deleteRuangan(uuid) {
    try {
      const result = await RuanganRepository.deleteRuangan(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting Ruangan: " + error.message);
    }
  }
}
