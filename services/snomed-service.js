import SNOMEDRepository from "../repositories/snomed-repository.js";
import SNOMEDValidation from "../validations/snomed-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class SNOMEDService {
  // Create a new SNOMED
  static async createSNOMED(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new SNOMED
      const newSNOMED = await SNOMEDRepository.addSNOMED(data);
      return newSNOMED;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Update a SNOMED by UUID
  static async updateSNOMED(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing SNOMED
      const updatedSNOMED = await SNOMEDRepository.updateSNOMED(uuid, data);
      return updatedSNOMED;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Get all SNOMED
  static async getAllSNOMED() {
    try {
      const snomedList = await SNOMEDRepository.getAllSNOMED();
      return snomedList;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Find a SNOMED by UUID
  static async getSNOMEDById(uuid) {
    try {
      const snomed = await SNOMEDRepository.findSNOMED(uuid);
      return snomed;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Search a SNOMED by Name
  static async searchSNOMED(query) {
    try {
      const snomed = await SNOMEDRepository.searchSNOMED(query);
      return snomed;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Delete a SNOMED by UUID
  static async deleteSNOMED(uuid) {
    try {
      const result = await SNOMEDRepository.deleteSNOMED(uuid);
      return result;
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }
}
