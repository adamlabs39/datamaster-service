import { z } from "zod";
import {
  codeRequired,
  faskesUuidRequired,
  isMultipleRequired,
  nameRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class TindakanValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255),
    SNOMED_uuid: z.string().max(255).optional().nullable(),
    ICD9_uuid: z.string().max(255).optional().nullable(),
    name: z.string().min(1, nameRequired).max(255),
    isMultiple: z.boolean(isMultipleRequired),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255).optional(),
    SNOMED_uuid: z.string().max(255).optional().nullable(),
    ICD9_uuid: z.string().max(255).optional().nullable(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    isMultiple: z.boolean(isMultipleRequired).optional(),
    status: z.boolean(statusRequired).optional(),
  });
}
