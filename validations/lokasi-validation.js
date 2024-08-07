import { z } from "zod";
import {
  codeBpjsInvalid,
  codeRequired,
  codeSatuSehatRequired,
  descriptionRequired,
  faskesUuidRequired,
  nameRequired,
  phoneRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class LokasiValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired),
    code: z.string().min(1, codeRequired).max(255),
    code_bpjs: z
      .string()
      .min(1, codeBpjsInvalid)
      .max(255)
      .optional()
      .nullable(),
    code_satuSehat: z
      .string()
      .min(1, codeSatuSehatRequired)
      .max(255)
      .optional()
      .nullable(),
    name: z.string().min(1, nameRequired).max(255),
    description: z.string().min(1, descriptionRequired).max(255),
    phone: z.string().min(1, phoneRequired).max(255),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().uuid(faskesUuidRequired).optional(),
    code: z.string().min(1, codeRequired).max(255),
    code_bpjs: z
      .string()
      .min(1, codeBpjsInvalid)
      .max(255)
      .optional()
      .nullable(),
    code_satuSehat: z
      .string()
      .min(1, codeSatuSehatRequired)
      .max(255)
      .optional()
      .nullable(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    description: z.string().min(1, descriptionRequired).max(255).optional(),
    phone: z.string().min(1, phoneRequired).max(255).optional(),
    status: z.boolean(statusRequired).optional(),
  });
}
