import { z } from "zod";

const jenisTarifRequired = "Jenis tarif required";
const codeRequired = "Code required";
const nameRequired = "Name required";
const statusRequired = "Status required";
const unitPelayananRequired = "Unit pelayanan tidak boleh kosong";
const penjaminRequired = "Penjamin required";
const tindakanRequired = "Tindakan required";
const listKomponenTarifRequired = "List komponen tarif required";
const nameTarifKomponenUidRequired = "Name tarif komponen uid required";
const tarifPerKomponenRequired = "Tarif per komponen required";

export default class TarifValidation {
  static CREATE_TINDAKAN = z
    .object({
      jenis_tarif: z
        .string({ required_error: jenisTarifRequired })
        .min(1, jenisTarifRequired)
        .max(255),
      code: z
        .string({ required_error: codeRequired })
        .min(1, codeRequired)
        .max(255),
      name: z.string().min(1, nameRequired).max(255),
      mode: z.string().min(1, "Mode required").max(255),
      grand_total: z.number("Grand total required"),
      is_mcu: z.boolean(),
      status: z.boolean(statusRequired),
      unit_pelayanan: z
        .array(
          z.object({
            unit_pelayanan: z.number().int(unitPelayananRequired),
            name: z
              .string(unitPelayananRequired)
              .min(1)
              .max(255)
              .nullable()
              .optional(),
          })
        )
        .min(1, unitPelayananRequired),
      penjamin: z
        .array(
          z.object({
            penjamin_uuid: z
              .string()
              .uuid({ required_error: penjaminRequired }),
            harga: z.number().nullable().optional(),
            name: z
              .string({ required_error: penjaminRequired })
              .min(1)
              .max(255)
              .nullable()
              .optional(),
          })
        )
        .min(1, penjaminRequired),
      tindakan_poli: z
        .array(
          z.object({
            tindakan_uuid: z.string(tindakanRequired).uuid(),
            list_komponen_tarif: z
              .array(
                z.object({
                  tarif_komponen_uuid: z
                    .string()
                    .uuid(nameTarifKomponenUidRequired),
                  tarif_per_komponen: z.number(tarifPerKomponenRequired),
                })
              )
              .min(1, listKomponenTarifRequired),
          })
        )
        .min(1, tindakanRequired),
      tarif_lab: z
        .array(
          z
            .object({
              tarif_lab_uuid: z
                .string()
                .uuid("Tarif lab UUID is required")
                .nullable()
                .optional(),
            })
            .nullable()
            .optional()
        )
        .nullable()
        .optional(),
    })
    .refine(
      (data) => {
        if (data.is_mcu === true) {
          return data.tarif_lab && data.tarif_lab.length > 0;
        }
        return true;
      },
      {
        message: "Tarif lab is required",
        path: ["tarif_lab"],
      }
    );

  static CREATE_RUANGAN = z.object({
    jenis_tarif: z
      .string({ required_error: jenisTarifRequired })
      .min(1, jenisTarifRequired)
      .max(255),
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255),
    unit_pelayanan: z.number({ required_error: unitPelayananRequired }).int(),
    ruangan_uuid: z
      .string({ required_error: "Ruangan tidak boleh kosong" })
      .uuid(),
    tarif_penjamin: z
      .array(
        z.object({
          penjamin_uuid: z.string().uuid({ required_error: penjaminRequired }),
          harga: z.number({
            required_error: "Harga tarif penjamin tidak boleh kosong..",
          }),
          name: z
            .string({ required_error: penjaminRequired })
            .min(1)
            .max(255)
            .nullable()
            .optional(),
        })
      )
      .min(1, penjaminRequired),
  });

  static UPDATE_TINDAKAN = z
    .object({
      jenis_tarif: z
        .string({ required_error: jenisTarifRequired })
        .min(1, jenisTarifRequired)
        .max(255)
        .optional(),
      code: z
        .string({ required_error: codeRequired })
        .min(1, codeRequired)
        .max(255)
        .optional(),
      name: z.string().min(1, nameRequired).max(255).optional(),
      mode: z.string().min(1, "Mode required").max(255).optional(),
      grand_total: z.number("Grand total required").optional(),
      is_mcu: z.boolean().optional(),
      status: z.boolean(statusRequired).optional(),
      unit_pelayanan: z
        .array(
          z.object({
            unit_pelayanan: z.number().int(unitPelayananRequired).optional(),
            name: z
              .string(unitPelayananRequired)
              .min(1)
              .max(255)
              .nullable()
              .optional(),
          })
        )
        .min(1, unitPelayananRequired)
        .optional(),
      penjamin: z
        .array(
          z.object({
            penjamin_uuid: z
              .string()
              .uuid({ required_error: penjaminRequired }),
            harga: z.number().nullable().optional(),
            name: z
              .string({ required_error: penjaminRequired })
              .min(1)
              .max(255)
              .nullable()
              .optional(),
          })
        )
        .min(1, penjaminRequired)
        .optional(),
      tindakan_poli: z
        .array(
          z.object({
            tindakan_uuid: z.string(tindakanRequired).uuid().optional(),
            list_komponen_tarif: z
              .array(
                z.object({
                  tarif_komponen_uuid: z
                    .string()
                    .uuid(nameTarifKomponenUidRequired)
                    .optional(),
                  tarif_per_komponen: z
                    .number(tarifPerKomponenRequired)
                    .optional(),
                })
              )
              .min(1, listKomponenTarifRequired)
              .optional(),
          })
        )
        .min(1, tindakanRequired)
        .optional(),
      tarif_lab: z
        .array(
          z.object({
            tarif_lab_uuid: z
              .string()
              .uuid("Tarif lab UUID is required")
              .optional(),
          })
        )
        .optional(),
    })
    .refine(
      (data) => {
        if (data.is_mcu === true) {
          return data.tarif_lab && data.tarif_lab.length > 0;
        }
        return true;
      },
      {
        message: "Tarif lab is required",
        path: ["tarif_lab"],
      }
    );

  static UPDATE_RUANGAN = z.object({
    jenis_tarif: z
      .string({ required_error: jenisTarifRequired })
      .min(1, jenisTarifRequired)
      .max(255)
      .optional(),
    code: z
      .string({ required_error: codeRequired })
      .min(1, codeRequired)
      .max(255)
      .optional(),
    unit_pelayanan: z
      .number({ required_error: unitPelayananRequired })
      .int()
      .optional(),
    ruangan_uuid: z
      .string({ required_error: "Ruangan tidak boleh kosong" })
      .uuid()
      .optional(),
    tarif_penjamin: z
      .array(
        z.object({
          penjamin_uuid: z
            .string()
            .uuid({ required_error: penjaminRequired })
            .optional(),
          harga: z
            .number({
              required_error: "Harga tarif penjamin tidak boleh kosong..",
            })
            .optional(),
          name: z
            .string({ required_error: penjaminRequired })
            .min(1)
            .max(255)
            .nullable()
            .optional(),
        })
      )
      .min(1, penjaminRequired)
      .optional(),
  });
}
