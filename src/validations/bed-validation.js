import { z } from "zod";
import {
  faskesUuidRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class BedValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().min(1, faskesUuidRequired).uuid(),
    ruangan_uuid: z
      .string()
      .min(1, "Ruangan UUID Required")
      .uuid()
      .optional()
      .nullable(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
    ruangan_uuid: z
      .string()
      .min(1, "Ruangan UUID Required")
      .uuid()
      .optional()
      .nullable(),
    status: z.boolean(statusRequired).optional(),
  });
}
