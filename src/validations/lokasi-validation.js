import { z } from "zod";

export default class LokasiValidation {

  static IMPORT = z.array(z.object({
    code: z.string().min(1, "Kode diperlukan").max(255),
    faskes_uuid: z.string({required_error: "faskes_uuid tidak boleh kosong"}).uuid({message: "uuid tidak valid"}),
      name: z.string().min(1, "Nama diperlukan").max(255),
      is_poli: z.boolean({
        required_error: "Status poli tidak boleh kosong",
        invalid_type_error: "Status poli harus berupa boolean",
      }),
      code_antrian_poli: z.string().max(255).optional().nullable(),
      description: z.string().min(1, "Deskripsi diperlukan").max(255),
      phone: z.string().min(1, "Nomor telepon diperlukan").max(100),
      email: z
        .string()
        .min(1, "Email diperlukan")
        .email("Format email tidak valid"),
      url: z.string().url("URL tidak valid"),
      status_operasional: z.string().min(1).max(255).optional().nullable(),
      org_id: z
        .string("UUID Organisasi diperlukan")
        .max(255)
        .optional()
        .nullable(),
      location_type: z.string().min(1, "Tipe lokasi diperlukan").max(255),
      class_code: z
        .string()
        .min(1, "Kode kelas diperlukan")
        .max(255)
        .optional()
        .nullable(),
      class_name: z
        .string()
        .min(1, "Nama kelas diperlukan")
        .max(255)
        .optional()
        .nullable(),
      part_of_name: z.string().nullable(),
      status: z.boolean({ required_error: "Status diperlukan" })
  }))

  static CREATE = z
    .object({
      code: z.string().min(1, "Kode diperlukan").max(255),
      name: z.string().min(1, "Nama diperlukan").max(255),
      is_poli: z.boolean({
        required_error: "Status poli tidak boleh kosong",
        invalid_type_error: "Status poli harus berupa boolean",
      }),
      code_antrian_poli: z.string().max(255).optional().nullable(),
      description: z.string().min(1, "Deskripsi diperlukan").max(255),
      phone: z.string().min(1, "Nomor telepon diperlukan").max(100),
      email: z
        .string()
        .min(1, "Email diperlukan")
        .email("Format email tidak valid"),
      url: z.string().url("URL tidak valid"),
      status_operasional: z.string().min(1).max(255).optional().nullable(),
      org_id: z
        .string("UUID Organisasi diperlukan")
        .max(255)
        .optional()
        .nullable(),
      location_type: z.string().min(1, "Tipe lokasi diperlukan").max(255),
      class_code: z
        .string()
        .min(1, "Kode kelas diperlukan")
        .max(255)
        .optional()
        .nullable(),
      class_name: z
        .string()
        .min(1, "Nama kelas diperlukan")
        .max(255)
        .optional()
        .nullable(),
      part_of: z.string().uuid().optional().nullable(),
      status: z.boolean({ required_error: "Status diperlukan" }),
    })
    .refine(
      (data) => {
        if (data.is_poli === true) {
          return (
            data.code_antrian_poli != null && data.code_antrian_poli !== ""
          );
        }
        return true;
      },
      {
        message: "Kode antrian poli diperlukan ketika is_poli bernilai true",
        path: ["code_antrian_poli"],
      }
    );
  static UPDATE = z
    .object({
      code: z.string().min(1, "Kode diperlukan").max(255).optional(),
      name: z.string().min(1, "Nama diperlukan").max(255).optional(),
      is_poli: z
        .boolean({
          required_error: "Status poli tidak boleh kosong",
          invalid_type_error: "Status poli harus berupa boolean",
        })
        .optional(),
      code_antrian_poli: z.string().max(255).optional().nullable(),
      description: z
        .string()
        .min(1, "Deskripsi diperlukan")
        .max(255)
        .optional(),
      phone: z.string().min(1, "Nomor telepon diperlukan").max(100).optional(),
      email: z
        .string()
        .min(1, "Email diperlukan")
        .email("Format email tidak valid")
        .optional(),
      url: z.string().url("URL tidak valid").optional().nullable(),
      status_operasional: z.string().min(1).max(255).optional().nullable(),
      org_id: z
        .string("UUID Organisasi diperlukan")
        .max(255)
        .optional()
        .nullable(),
      location_type: z
        .string()
        .min(1, "Tipe lokasi diperlukan")
        .max(255)
        .optional(),
      class_code: z
        .string()
        .min(1, "Kode kelas diperlukan")
        .max(255)
        .optional()
        .nullable(),
      class_name: z
        .string()
        .min(1, "Nama kelas diperlukan")
        .max(255)
        .optional()
        .nullable(),
      part_of: z.string().uuid().optional().nullable(),
      status: z.boolean({ required_error: "Status diperlukan" }).optional(),
    })
    .refine(
      (data) => {
        if (data.is_poli === true) {
          return (
            data.code_antrian_poli != null && data.code_antrian_poli !== ""
          );
        }
        return true;
      },
      {
        message: "Kode antrian poli diperlukan ketika is_poli bernilai true",
        path: ["code_antrian_poli"],
      }
    );
}
