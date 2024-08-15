import { z } from "zod";
import {
  codeRequired,
  faskesUuidRequired,
  nameRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class KategoriRuanganValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255),
    name: z.string().min(1, nameRequired).max(255).optional().nullable(),
    status: z.boolean(statusRequired).optional().nullable(),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional().nullable(),
    status: z.boolean(statusRequired).optional().nullable(),
  });
}
