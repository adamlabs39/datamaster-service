import { z } from "zod";
import {
  addressRequired,
  codeRequired,
  faskesUuidRequired,
  nameRequired,
  phoneMaxLength,
  phoneRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class PenjaminValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255),
    name: z.string().min(1, nameRequired).max(255),
    phone: z
      .string()
      .min(1, phoneRequired)
      .max(15, phoneMaxLength)
      .optional()
      .nullable(),
    address: z.string().min(1, addressRequired).max(255).optional().nullable(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    phone: z
      .string()
      .min(1, phoneRequired)
      .max(15, phoneMaxLength)
      .optional()
      .nullable(),
    address: z.string().min(1, addressRequired).max(255).optional().nullable(),
    status: z.boolean(statusRequired).optional(),
  });
}
