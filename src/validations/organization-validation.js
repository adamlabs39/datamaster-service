import { z } from "zod";
import {
  addressCityRequired,
  addressRequired,
  codeMaxLength,
  codeRequired,
  emailInvalid,
  emailRequired,
  faskesUuidRequired,
  nameMaxLength,
  nameRequired,
  phoneMaxLength,
  phoneRequired,
  postalCodeRequired,
  statusRequired,
  urlInvalid,
} from "./message-validation-error.js";

export default class OrganizationValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255, codeMaxLength),
    name: z.string().min(1, nameRequired).max(255),
    email: z.string().min(1, emailRequired).email(emailInvalid).max(255),
    phone: z.string().min(1, phoneRequired).max(255),
    url: z.string().url(urlInvalid).max(255),
    address_uuid: z.string().min(1, addressRequired).uuid(addressRequired),
    status: z.boolean(statusRequired),
    part_of_name: z.string().min(1).max(255).optional().nullable(),
    part_of: z.string().min(1).max(255).optional().nullable(),
    satu_sehat_id: z.string().min(1).max(255),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255, codeMaxLength).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    email: z
      .string()
      .min(1, emailRequired)
      .email(emailInvalid)
      .max(255)
      .optional(),
    phone: z.string().min(1, phoneRequired).max(255).optional(),
    url: z.string().url(urlInvalid).max(255).optional(),
    address_uuid: z
      .string()
      .min(1, addressRequired)
      .uuid(addressRequired)
      .optional(),
    status: z.boolean(statusRequired).optional(),
    part_of_name: z.string().min(1).max(255).optional().nullable(),
    part_of: z.string().min(1).max(255).optional().nullable(),
    satu_sehat_id: z.string().min(1).max(255).optional(),
  });
}
