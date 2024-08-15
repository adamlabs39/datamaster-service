import { z } from "zod";
import {
  codeAntrianRequired,
  codeBpjsInvalid,
  codeSatuSehatRequired,
  faskesUuidRequired,
  lokasiUuidRequired,
  nameRequired,
  sipRequired,
  statusRequired,
  titleInvalid,
} from "./message-validation-error.js";

export default class DokterValidation {
  static CREATE = z.object({
    faskes_uuid: z.string().min(1, faskesUuidRequired).uuid(),
    code_bpjs: z.string().max(255, codeBpjsInvalid),
    code_antrian: z.string().min(1, codeAntrianRequired).max(255),
    name: z.string().min(1, nameRequired).max(255),
    title: z.string().max(25, titleInvalid).optional().nullable(),
    SIP: z.string().min(1, sipRequired).max(255),
    STR: z.string().min(1, "STR Required").max(255),
    lokasi_uuid: z.string().uuid(lokasiUuidRequired),
    satu_sehat_id: z.string().min(1, codeSatuSehatRequired).max(255),
    NIK: z.string().min(1, "NIK Required").max(255),
    tanggal_lahir: z.number().int("Tanggal Lahir Required"),
    gender: z.string().min(1, "Gender Required").max(100),
    status: z.boolean(statusRequired),
  });

  static UPDATE = z.object({
    faskes_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
    code_bpjs: z.string().max(255, codeBpjsInvalid).optional(),
    code_antrian: z.string().min(1, codeAntrianRequired).max(255).optional(),
    name: z.string().min(1, nameRequired).max(255).optional(),
    title: z.string().max(25, titleInvalid).optional().nullable(),
    SIP: z.string().min(1, sipRequired).max(255).optional(),
    STR: z.string().min(1, "STR Required").max(255).optional(),
    lokasi_uuid: z.string().uuid(lokasiUuidRequired).optional(),
    satu_sehat_id: z.string().min(1, codeSatuSehatRequired).max(255).optional(),
    NIK: z.string().min(1, "NIK Required").max(255).optional(),
    tanggal_lahir: z.number().int("Tanggal Lahir Required").optional(),
    gender: z.string().min(1, "Gender Required").max(100).optional(),
    status: z.boolean(statusRequired).optional(),
  });
}
