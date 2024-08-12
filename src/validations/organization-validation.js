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
    name: z.string().min(1, nameRequired).max(255, nameMaxLength),
    phone: z.string().min(1, phoneRequired).max(15, phoneMaxLength),
    email: z.string().min(1, emailRequired).email(emailInvalid).max(255),
    url: z.string().url(urlInvalid).max(255).optional().nullable(),
    address: z.string().min(1, addressRequired).max(255),
    address_city: z.string().min(1, addressCityRequired).max(255),
    postal_code: z.number().int(postalCodeRequired).optional().nullable(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    code: z.string().min(1, codeRequired).max(255, codeMaxLength).optional(),
    name: z.string().min(1, nameRequired).max(255, nameMaxLength).optional(),
    phone: z.string().min(1, phoneRequired).max(15, phoneMaxLength).optional(),
    email: z
      .string()
      .min(1, emailRequired)
      .email(emailInvalid)
      .max(255)
      .optional(),
    url: z.string().url(urlInvalid).max(255).optional().nullable(),
    address: z.string().min(1, addressRequired).max(255).optional(),
    address_city: z.string().min(1, addressCityRequired).max(255).optional(),
    postal_code: z.number().int(postalCodeRequired).optional().nullable(),
    status: z.boolean(statusRequired).optional(),
  });
}
