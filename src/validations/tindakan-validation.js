import { z } from "zod";
import {
  codeRequired,
  faskesUuidRequired,
  nameRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class TindakanValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255),
    name: z.string().min(1, nameRequired).max(255),
    snomed_uuid: z.string().max(255).optional().nullable(),
    icd9_uuid: z.string().max(255).optional().nullable(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    snomed_uuid: z.string().max(255).optional().nullable(),
    icd9_uuid: z.string().max(255).optional().nullable(),
    status: z.boolean(statusRequired).optional(),
  });
}
