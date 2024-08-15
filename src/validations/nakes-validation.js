import { z } from "zod";
import {
  codeSatuSehatRequired,
  faskesUuidRequired,
  nameRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class NakesValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().min(1, faskesUuidRequired).uuid(),
    name: z.string().min(1, nameRequired).max(255),
    satu_sehat_id: z.string().min(1, codeSatuSehatRequired).max(255),
    NIK: z.string().min(1, "NIK Required").max(255),
    STR: z.string().min(1, "STR Required").max(255),
    gender: z.string().min(1, "Gender Required").max(100),
    tanggal_lahir: z.number().int("Tanggal Lahir Required").optional(),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    satu_sehat_id: z.string().min(1, codeSatuSehatRequired).max(255).optional(),
    NIK: z.string().min(1, "NIK Required").max(255).optional(),
    gender: z.string().min(1, "Gender Required").max(100).optional(),
    STR: z.string().min(1, "STR Required").max(255).optional(),
    tanggal_lahir: z.number().int("Tanggal Lahir Required").optional(),
    status: z.boolean(statusRequired).optional(),
  });
}
