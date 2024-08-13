import { z } from "zod";
import {
  codeRequired,
  codeSatuSehatRequired,
  descriptionRequired,
  emailInvalid,
  emailRequired,
  faskesUuidRequired,
  nameRequired,
  phoneRequired,
  statusRequired,
  urlInvalid,
} from "./message-validation-error.js";

export default class LokasiValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255),
    name: z.string().min(1, nameRequired).max(255),
    description: z.string().min(1, descriptionRequired).max(255),
    phone: z.string().min(1, phoneRequired).max(100),
    email: z
      .string()
      .min(1, emailRequired)
      .email(emailInvalid)
      .optional()
      .nullable(),
    url: z.string().min(1).url(urlInvalid).optional().nullable(),
    status_oprasional: z.string().min(1).max(255).optional().nullable(),
    organization_uuid: z.string().uuid("Organization UUID required"),
    satu_sehat_id: z.string().min(1, codeSatuSehatRequired).max(255),
    location_type: z
      .string()
      .min(1, "location_type required")
      .max(255)
      .optional()
      .nullable(),
    class_code: z
      .string()
      .min(1, "class_code required")
      .max(255)
      .optional()
      .nullable(),
    class_name: z
      .string()
      .min(1, "class_name required")
      .max(255)
      .optional()
      .nullable(),
    part_of_name: z
      .string()
      .min(1, "part_of_name required")
      .max(255)
      .optional()
      .nullable(),
    part_of: z
      .string()
      .min(1, "part_of required")
      .max(255)
      .optional()
      .nullable(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    description: z.string().min(1, descriptionRequired).max(255).optional(),
    phone: z.string().min(1, phoneRequired).max(100).optional(),
    email: z
      .string()
      .min(1, emailRequired)
      .email(emailInvalid)
      .optional()
      .nullable(),
    url: z.string().min(1).url(urlInvalid).optional().nullable(),
    status_oprasional: z.string().min(1).max(255).optional().nullable(),
    organization_uuid: z.string().uuid("Organization UUID required").optional(),
    satu_sehat_id: z
      .string()
      .min(1, "satu_sehat_id required")
      .max(255)
      .optional(),
    location_type: z
      .string()
      .min(1, "location_type required")
      .max(255)
      .optional()
      .nullable(),
    class_code: z
      .string()
      .min(1, "class_code required")
      .max(255)
      .optional()
      .nullable(),
    class_name: z
      .string()
      .min(1, "class_name required")
      .max(255)
      .optional()
      .nullable(),
    part_of_name: z
      .string()
      .min(1, "part_of_name required")
      .max(255)
      .optional()
      .nullable(),
    part_of: z
      .string()
      .min(1, "part_of required")
      .max(255)
      .optional()
      .nullable(),
    status: z.boolean(statusRequired).optional(),
  });
}
