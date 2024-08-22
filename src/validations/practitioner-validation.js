import { z } from "zod";
import {
  codeBpjsInvalid,
  sipRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class PractitionerValidation {
  static CREATE = z.object({
    pegawai_uuid: z.string().min(1, "Pegawai Required").uuid(),
    code_bpjs: z.string().max(255, codeBpjsInvalid),
    sip: z.string().min(1, sipRequired).max(255),
    str: z.string().min(1, "STR Required").max(255),
    status: z.boolean(statusRequired),
    // faskes_uuid: z.string().min(1, faskesUuidRequired).uuid(),
    // code_antrian: z.string().min(1, codeAntrianRequired).max(255),
    // name: z.string().min(1, nameRequired).max(255),
    // title: z.string().max(25, titleInvalid).optional().nullable(),
    // lokasi_uuid: z.string().uuid(lokasiUuidRequired),
    // nik: z.string().min(1, "NIK Required").max(255),
    // tanggal_lahir: z.date("Tanggal Lahir Required"),
    // gender: z.string().min(1, "Gender Required").max(100),
  });

  static UPDATE = z.object({
    code_bpjs: z.string().max(255, codeBpjsInvalid).optional(),
    pegawai_uuid: z.string().min(1, "Pegawai Required").uuid().optional(),
    sip: z.string().min(1, sipRequired).max(255).optional(),
    str: z.string().min(1, "STR Required").max(255).optional(),
    status: z.boolean(statusRequired).optional(),
    // faskes_uuid: z.string().min(1, faskesUuidRequired).uuid().optional(),
    // code_antrian: z.string().min(1, codeAntrianRequired).max(255).optional(),
    // name: z.string().min(1, nameRequired).max(255).optional(),
    // title: z.string().max(25, titleInvalid).optional().nullable(),
    // lokasi_uuid: z.string().uuid(lokasiUuidRequired).optional(),
    // nik: z.string().min(1, "NIK Required").max(255).optional(),
    // tanggal_lahir: z.date("Tanggal Lahir Required").optional(),
    // gender: z.string().min(1, "Gender Required").max(100).optional(),
  });
}
