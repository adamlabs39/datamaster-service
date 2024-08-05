import DokterRepository from "../repositories/dokter-repository.js";
import { parseData } from "../utils/date-parsing.js";
import DokterValidation from "../validations/dokter-validation.js";
import ZodValidator from "../validations/validator.js";

export default class DokterService {
  // Create a new Dokter
  static async createDokter(data) {
    // // Fungsi untuk mengonversi data sesuai schema
    // const resultParsing = parseData(data);

    // // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DokterValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Create a new Dokter
      const newDokter = await DokterRepository.addDokter(data);
      return newDokter;
    } catch (error) {
      throw new Error("Error while creating dokter: " + error.message);
    }
  }

  // Update a Dokter by UUID
  static async updateDokter(uuid, data) {
    const resultParsing = parseData(data);

    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DokterValidation.UPDATE,
      resultParsing
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Dokter
      const updatedDokter = await DokterRepository.updateDokter(uuid, data);
      return updatedDokter;
    } catch (error) {
      throw new Error("Error while updating dokter: " + error.message);
    }
  }

  // Get all Dokter
  static async getAllDokter() {
    try {
      const dokterList = await DokterRepository.getAllDokter();
      return dokterList;
    } catch (error) {
      throw new Error("Error while retrieving dokter: " + error.message);
    }
  }

  // Find a Dokter by UUID
  static async getDokterById(uuid) {
    try {
      const dokter = await DokterRepository.findDokter(uuid);
      return dokter;
    } catch (error) {
      throw new Error("Error while finding dokter: " + error.message);
    }
  }

  // Delete a Dokter by UUID
  static async searchDokter(query) {
    try {
      const dokter = await DokterRepository.searchDokter(query);
      return dokter;
    } catch (error) {
      throw new Error("Error while deleting Dokter: " + error.message);
    }
  }

  // Delete a Dokter by UUID
  static async deleteDokter(uuid) {
    try {
      const result = await DokterRepository.deleteDokter(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting Dokter: " + error.message);
    }
  }
}
