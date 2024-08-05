import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class TarifService {
  // Create a new Tarif
  static async createTarif(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Tarif
      const newTarif = await TarifRepository.addTarif(data);
      return newTarif;
    } catch (error) {
      throw new DatabaseException(error.message);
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
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Tarif
      const updatedTarif = await TarifRepository.updateTarif(uuid, data);

      return updatedTarif;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Get all Tarif
  static async getAllTarif() {
    try {
      const tarifList = await TarifRepository.getAllTarif();
      return tarifList;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Find a Tarif by UUID
  static async getTarifById(uuid) {
    try {
      const tarif = await TarifRepository.findTarif(uuid);
      return tarif;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  static async searchTarif(query) {
    try {
      const tarif = await TarifRepository.searchTarif(query);
      return tarif;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
    try {
      const result = await TarifRepository.deleteTarif(uuid);
      return result;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }
}
