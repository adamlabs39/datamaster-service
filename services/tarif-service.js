import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";

export default class TarifService {
  // Create a new Tarif
  static async createTarif(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.CREATE,
      data
    );

    // console.log(validationResult.errors);
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " +
          validationResult.errors[0].path[0] +
          " " +
          validationResult.errors[0].message +
          " or " +
          validationResult.errors[0].code
      );
    }

    try {
      // Create a new Tarif
      const newTarif = await TarifRepository.addTarif(data);
      return newTarif;
    } catch (error) {
      throw new Error("Error while creating Tarif: " + error.message);
    }
  }

  // Update a Tarif by UUID
  static async updateTarif(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Tarif
      const updatedTarif = await TarifRepository.updateTarif(uuid, data);
      return updatedTarif;
    } catch (error) {
      throw new Error("Error while updating Tarif: " + error.message);
    }
  }

  // Get all Tarif
  static async getAllTarif() {
    try {
      const tarifList = await TarifRepository.getAllTarif();
      return tarifList;
    } catch (error) {
      throw new Error("Error while retrieving Tarif: " + error.message);
    }
  }

  // Find a Tarif by UUID
  static async getTarifById(uuid) {
    try {
      const tarif = await TarifRepository.findTarif(uuid);
      return tarif;
    } catch (error) {
      throw new Error("Error while finding Tarif: " + error.message);
    }
  }

  static async searchTarif(query) {
    try {
      const tarif = await TarifRepository.searchTarif(query);
      return tarif;
    } catch (error) {
      throw new Error("Error while searching Tarif: " + error.message);
    }
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
    try {
      const result = await TarifRepository.deleteTarif(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting Tarif: " + error.message);
    }
  }
}
