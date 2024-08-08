import { Router } from "express";
import OrganizationController from "../controllers/organization-controller.js";

const organizationRouter = Router();

// Organization
organizationRouter.post(
  "/organization",
  OrganizationController.createOrganization
);
organizationRouter.put(
  "/organization/:uuid",
  OrganizationController.updateOrganization
);
organizationRouter.get(
  "/organization",
  OrganizationController.getAllOrganization
);
organizationRouter.get(
  "/organization/export",
  OrganizationController.exportOrganization
);
organizationRouter.post(
  "/organization/import",
  OrganizationController.importOrganization
);
organizationRouter.get(
  "/organization/aktif",
  OrganizationController.getAllOrganizationAktif
);
organizationRouter.get(
  "/organization/:uuid",
  OrganizationController.getOrganizationById
);
organizationRouter.delete(
  "/organization/:uuid",
  OrganizationController.deleteOrganization
);

export default organizationRouter;
