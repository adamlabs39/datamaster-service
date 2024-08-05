import LokasiRepository from "../repositories/lokasi-repository.js";
import LokasiValidation from "../validations/lokasi-validation.js";
import ZodValidator from "../validations/validator.js";

export default class LokasiService {
  // Create a new Lokasi
  static async createLokasi(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LokasiValidation.CREATE,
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
      // Create a new Lokasi
      const newLokasi = await LokasiRepository.addLokasi(data);
      return newLokasi;
    } catch (error) {
      throw new Error("Error while creating lokasi: " + error.message);
    }
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LokasiValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Lokasi
      const updatedLokasi = await LokasiRepository.updateLokasi(uuid, data);
      return updatedLokasi;
    } catch (error) {
      throw new Error("Error while updating lokasi: " + error.message);
    }
  }

  // Get all Lokasi
  static async getAllLokasi() {
    try {
      const lokasiList = await LokasiRepository.getAllLokasi();
      return lokasiList;
    } catch (error) {
      throw new Error("Error while retrieving lokasi: " + error.message);
    }
  }

  // Find a Lokasi by UUID
  static async getLokasiById(uuid) {
    try {
      const lokasi = await LokasiRepository.findLokasi(uuid);
      return lokasi;
    } catch (error) {
      throw new Error("Error while finding lokasi: " + error.message);
    }
  }

  // search a Lokasi by name
  static async searchLokasi(query) {
    try {
      const lokasi = await LokasiRepository.searchLokasi(query);
      return lokasi;
    } catch (error) {
      throw new Error("Error while searching lokasi: " + error.message);
    }
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    try {
      const result = await LokasiRepository.deleteLokasi(uuid);
      return result;
    } catch (error) {
      throw new Error("Error while deleting lokasi: " + error.message);
    }
  }
}
