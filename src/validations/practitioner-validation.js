import { z } from "zod";
import {
  codeBpjsInvalid,
  sipRequired,
  statusRequired,
} from "./message-validation-error.js";

export default class PractitionerValidation {
  static CREATE_DOKTER = z.object({
    pegawai_uuid: z
      .string({ required_error: "Pegawai uuid tidak boleh kosong" })
      .min(1, "Pegawai Required")
      .uuid(),
    code_bpjs: z
      .string({ required_error: "Code BPJS tidak boleh kosong" })
      .max(255, codeBpjsInvalid),
    sip: z.string().min(1, sipRequired).max(255).nullable().optional(),
    str: z.string().min(1, "STR Required").max(255).nullable().optional(),
    file_sign: z
      .string({ required_error: "File sign tidak boleh kosong" })
      .nullable()
      .optional(),
    is_doctor: z.boolean({ required_error: "Is doctor tidak boleh kosong" }),
    code_antrian_dokter: z
      .string({ required_error: "Code antrian dokter tidak boleh kosong" })
      .min(1)
      .max(15),
    practitioner_poli: z.array(
      z.object({
        lokasi_uuid: z
          .string({ required_error: "location_uuid tidak boleh kosong" })
          .uuid(),
        name: z.string().min(1).max(255).nullable().optional(),
      })
    ),
    status: z.boolean({ required_error: statusRequired }),
  });
  static CREATE_NON_DOKTER = z.object({
    pegawai_uuid: z
      .string({ required_error: "Pegawai uuid tidak boleh kosong" })
      .min(1, "Pegawai Required")
      .uuid(),
    str: z.string().min(1, "STR Required").max(255).nullable().optional(),
    is_doctor: z.boolean({ required_error: "Is doctor tidak boleh kosong" }),
    status: z.boolean({ required_error: statusRequired }),
  });

  static UPDATE = z.object({
    code_bpjs: z.string().max(255, codeBpjsInvalid).optional(),
    pegawai_uuid: z.string().min(1, "Pegawai Required").uuid().optional(),
    sip: z.string().min(1, sipRequired).max(255).optional(),
    str: z.string().min(1, "STR Required").max(255).optional(),
    file_sign: z
      .string({ required_error: "File sign tidak boleh kosong" })
      .nullable()
      .optional(),
    is_doctor: z
      .boolean({ required_error: "is doctor tidak boleh kosong" })
      .optional(),
    code_antrian_dokter: z
      .string({ required_error: "Code antrian dokter tidak boleh kosong" })
      .min(1)
      .max(15),
    status: z.boolean(statusRequired).optional(),
  });
}
