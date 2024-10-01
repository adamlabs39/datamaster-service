import { z } from "zod";
import {
  addressRequired,
  codeMaxLength,
  codeRequired,
  emailInvalid,
  emailRequired,
  nameRequired,
  phoneRequired,
  statusRequired,
  urlInvalid,
} from "./message-validation-error.js";

export default class OrganizationValidation {
  static CREATE = z.object({
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255, codeMaxLength),
    name: z
      .string({ required_error: nameRequired })
      .min(1, nameRequired)
      .max(255),
    email: z
      .string({ required_error: emailRequired })
      .min(1, emailRequired)
      .email(emailInvalid)
      .max(255),
    phone: z
      .string({ required_error: phoneRequired })
      .min(1, phoneRequired)
      .max(255),
    address_code: z
      .string({ required_error: "Alamat tidak boleh kosong" })
      .min(1)
      .max(255),
    url: z
      .string({ required_error: "URL tidak boleh kosong" })
      .url(urlInvalid)
      .max(255),
    status: z.boolean({ required_error: statusRequired }),
    part_of: z.string().min(1).max(255).optional().nullable(),
  });

  static UPDATE = z.object({
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255, codeMaxLength)
      .optional(),
    name: z
      .string({ required_error: nameRequired })
      .min(1, nameRequired)
      .max(255)
      .optional(),
    email: z
      .string({ required_error: emailRequired })
      .min(1, emailRequired)
      .email(emailInvalid)
      .max(255)
      .optional(),
    phone: z
      .string({ required_error: phoneRequired })
      .min(1, phoneRequired)
      .max(255)
      .optional(),
    url: z
      .string({ required_error: "URL tidak boleh kosong" })
      .url(urlInvalid)
      .max(255)
      .optional(),
    status: z.boolean({ required_error: statusRequired }).optional(),
    part_of: z.string().min(1).max(255).optional().nullable(),
  });
}
