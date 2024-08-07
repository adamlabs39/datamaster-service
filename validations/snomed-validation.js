import { z } from "zod";
import {
  codeRequired,
  nameRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class SNOMEDValidation {
  static CREATE = z.object({
    code: z.string().min(1, codeRequired).max(255),
    name: z.string().min(1, nameRequired).max(255),
    status: z.boolean(statusRequired).optional().nullable(),
  });

  static UPDATE = z.object({
    code: z.string().min(1, codeRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    status: z.boolean(statusRequired).optional().nullable(),
  });
}
