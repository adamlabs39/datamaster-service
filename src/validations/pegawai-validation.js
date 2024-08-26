import { z } from "zod";
import {
  faskesUuidRequired,
  nameRequired,
  statusRequired,
  titleInvalid,
} from "./message-validation-error.js";

export default class PegawaiValidation {
  static CREATE = z.object({
    name: z.string().min(1, nameRequired).max(255),
    nik: z.string().min(1, "NIK Required").max(255),
    tipe: z.number().int(),
    title: z.string().max(25, titleInvalid).optional().nullable(),
    tanggal_lahir: z.date("Tanggal Lahir Required"),
    gender: z.string().min(1, "Gender Required").max(15),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    name: z.string().min(1, nameRequired).max(255).optional(),
    nik: z.string().min(1, "NIK Required").max(255).optional(),
    tipe: z.number().int().optional(),
    title: z.string().max(25, titleInvalid).optional().nullable(),
    tanggal_lahir: z.date("Tanggal Lahir Required").optional(),
    gender: z.string().min(1, "Gender Required").max(15).optional(),
    status: z.boolean(statusRequired).optional(),
  });
}
