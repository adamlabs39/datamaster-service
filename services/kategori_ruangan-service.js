import KategoriRuanganRepository from "../repositories/kategori_ruangan-repository.js";
import KategoriRuanganValidation from "../validations/kategori_ruangan-validation.js";
import ZodValidator from "../validations/validator.js";

export default class KategoriRuanganService {
  // Create a new KategoriRuangan
  static async createKategoriRuangan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.CREATE,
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
      // Create a new KategoriRuangan
      const newKategoriRuangan =
        await KategoriRuanganRepository.addKategoriRuangan(data);
      return newKategoriRuangan;
    } catch (error) {
      throw new Error(
        "Error while creating kategori ruangan: " + error.message
      );
    }
  }

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing KategoriRuangan
      const updatedKategoriRuangan =
        await KategoriRuanganRepository.updateKategoriRuangan(uuid, data);
      return updatedKategoriRuangan;
    } catch (error) {
      throw new Error(
        "Error while updating kategori ruangan: " + error.message
      );
    }
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuangan() {
    try {
      const kategoriRuanganList =
        await KategoriRuanganRepository.getAllKategoriRuangan();
      return kategoriRuanganList;
    } catch (error) {
      throw new Error(
        "Error while retrieving kategori ruangan: " + error.message
      );
    }
  }

  // Find a KategoriRuangan by UUID
  static async getKategoriRuanganById(uuid) {
    try {
      const kategoriRuangan =
        await KategoriRuanganRepository.findKategoriRuangan(uuid);
      return kategoriRuangan;
    } catch (error) {
      throw new Error("Error while finding kategori ruangan: " + error.message);
    }
  }

  // Search a Faskes by Name
  static async searchKategoriRuangan(query) {
    try {
      const kategoriRuangan = await KategoriRuanganRepository.searchKategoriRuangan(query);
      return kategoriRuangan;
    } catch (error) {
      throw new Error("Error while searching Kategori Ruangan: " + error.message);
    }
  }

  // Delete a KategoriRuangan by UUID
  static async deleteKategoriRuangan(uuid) {
    try {
      const result = await KategoriRuanganRepository.deleteKategoriRuangan(
        uuid
      );
      return result;
    } catch (error) {
      throw new Error("Error while deleting KategoriRuangan: " + error.message);
    }
  }
}
