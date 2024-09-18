import { z } from "zod";
import {
  codeRequired,
  descriptionRequired,
  emailInvalid,
  emailRequired,
  nameRequired,
  phoneRequired,
  statusRequired,
  urlInvalid,
} from "./message-validation-error.js";

export default class LokasiValidation {
  static CREATE = z.object({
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
    org_id: z
      .string("Organization UUID required")
      .min(1)
      .max(255)
      .nullable()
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
    is_poli: z.boolean({ required_error: "Is poli tidak boleh kosong" }),
    code_antrian_poli: z
      .string({ required_error: "Code antrian poli tidak boleh kosong" })
      .min(1)
      .max(255)
      .nullable()
      .optional(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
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
    org_id: z
      .string("Organization UUID required")
      .min(1)
      .max(255)
      .nullable()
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
    is_poli: z
      .boolean({ required_error: "Is poli tidak boleh kosong" })
      .optional(),
    code_antrian_poli: z
      .string({ required_error: "Code antrian poli tidak boleh kosong" })
      .min(1)
      .max(255)
      .nullable()
      .optional(),
  });
}
