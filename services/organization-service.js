import ValidationException from "../errors/validation-exception.js";
import OrganizationRepository from "../repositories/organization-repository.js";
import OrganizationValidation from "../validations/organization-validation.js";
import ZodValidator from "../validations/validator.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class OrganizationService {
  // Create a new Organization
  static async createOrganization(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      OrganizationValidation.CREATE,
      data
    );

    // console.log(validationResult.errors);

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Organization
      await OrganizationRepository.addOrganization(data);
      return successResponse("Organization berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Organization
  static async exportOrganization() {
    try {
      const result = await OrganizationRepository.exportOrganization();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Organization
  static async importOrganization(file) {
    try {
      await OrganizationRepository.importOrganization(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Organization by UUID
  static async updateOrganization(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      OrganizationValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }
    try {
      // Update the existing Organization
      await OrganizationRepository.updateOrganization(uuid, data);

      return successResponse("Organization berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Organization
  static async getAllOrganization(page, pageSize) {
    try {
      const result = await OrganizationRepository.getAllOrganization(
        page,
        pageSize
      );
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.organizationList,
        {
          currentPage: result.paginationInfo.currentPage,
          totalPages: result.paginationInfo.totalPages,
          limit: result.paginationInfo.limit,
          totalItems: result.totalItems,
        }
      );
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Organization
  static async getAllOrganizationAktif() {
    try {
      const result = await OrganizationRepository.getAllOrganizationAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Organization
  static async getAllOrganizationAktif() {
    try {
      const result = await OrganizationRepository.getAllOrganizationAktif();

      // console.log(result);

      return successResponse("Organization berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Organization by UUID
  static async getOrganizationById(uuid) {
    try {
      const organization = await OrganizationRepository.findOrganization(uuid);
      return successResponse("Organization berhasil didapatkan!", organization);
    } catch (error) {
      console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Organization by Name
  static async searchOrganization(query, page, pageSize) {
    try {
      const result = await OrganizationRepository.searchOrganization(
        query,
        page,
        pageSize
      );

      return successResponse(
        "Organization berhasil didapatkan!",
        result.organizationList,
        {
          currentPage: result.paginationInfo.currentPage,
          totalPages: result.paginationInfo.totalPages,
          limit: result.paginationInfo.limit,
          totalItems: result.totalItems,
        }
      );
    } catch (error) {
      console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Organization by UUID
  static async deleteOrganization(uuid) {
    try {
      await OrganizationRepository.deleteOrganization(uuid);
      return successResponse("Organization berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
