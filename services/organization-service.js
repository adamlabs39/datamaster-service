import OrganizationRepository from "../repositories/organization-repository.js";
import OrganizationValidation from "../validations/organization-validation.js";
import ZodValidator from "../validations/validator.js";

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
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Create a new Organization
      const newOrganization = await OrganizationRepository.addOrganization(
        data
      );
      return newOrganization;
    } catch (error) {
      throw new Error("Error while creating Organization: " + error.message);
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
      throw new Error(
        "Validation error: " + validationResult.errors[0].message
      );
    }

    try {
      // Update the existing Organization
      const updatedOrganization =
        await OrganizationRepository.updateOrganization(uuid, data);
      return updatedOrganization;
    } catch (error) {
      throw new Error("Error while updating Organization: " + error.message);
    }
  }

  // Get all Organization
  static async getAllOrganization() {
    try {
      const organizationList =
        await OrganizationRepository.getAllOrganization();
      return organizationList;
    } catch (error) {
      throw new Error("Error while retrieving Organization: " + error.message);
    }
  }

  // Find a Organization by UUID
  static async getOrganizationById(uuid) {
    try {
      const organization = await OrganizationRepository.findOrganization(uuid);
      return organization;
    } catch (error) {
      throw new Error("Error while finding Organization: " + error.message);
    }
  }

  // Search a Organization by Name
  static async searchOrganization(query) {
    try {
      const organization = await OrganizationRepository.searchOrganization(
        query
      );
      return organization;
    } catch (error) {
      throw new Error("Error while deleting Organization: " + error.message);
    }
  }

  // Delete a Organization by UUID
  static async deleteOrganization(uuid) {
    try {
      const result = await OrganizationRepository.deleteOrganization(uuid);
      return result;
    } catch (error) {
      throw new Error(error.message);
    }
  }
}
