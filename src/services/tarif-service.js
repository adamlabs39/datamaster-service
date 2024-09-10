import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import TarifPelayananService from "./tarif_pelayanan-service.js";
import TarifPenjaminService from "./tarif_penjamin-service.js";
import TarifKomponenTindakanPoliService from "./tarif_komponen_tindakan_poli-service.js";
import db from "../configurations/database.js";
import TarifLabService from "./tarif_lab-service.js";
import TarifRuanganService from "./tarif_ruangan-service.js";
import PenjaminService from "./penjamin-service.js";
import RuanganService from "./ruangan-service.js";
import KategoriRuanganService from "./kategori_ruangan-service.js";
import Result from "../response/result.js";

export default class TarifService {
  static async createTarifTindakan(data) {
    return db.transaction(async (transaction) => {
      const validationResult = ZodValidator.validate(
        TarifValidation.CREATE_TINDAKAN,
        data
      );
      if (validationResult.errors) {
        throw new ValidationException({ errors: validationResult.errors });
      }

      const existingCodeTarif = await TarifRepository.findTarifByCode(
        data.code
      );
      if (existingCodeTarif) {
        throw new ConflictException();
      }

      const tarif = {
        faskes_uuid: data.faskes_uuid,
        jenis_tarif: data.jenis_tarif,
        code: data.code,
        name: data.name,
        grand_total: data.grand_total,
        mode: data.mode,
        status: data.status ?? true,
        is_mcu: data.is_mcu ?? false,
      };

      const {
        faskes_uuid,
        unit_pelayanan,
        penjamin,
        tindakan_poli,
        tarif_lab,
      } = data;

      const { uuid: tarif_uuid } = await TarifRepository.addTarif(
        tarif,
        transaction
      );

      const unitPelayanan = unit_pelayanan.map((pelayanan) => ({
        ...pelayanan,
        faskes_uuid,
        tarif_uuid,
      }));
      const tarifPenjamin = penjamin.map((penjamin) => ({
        ...penjamin,
        faskes_uuid,
        tarif_uuid,
      }));
      const tindakanPoli = tindakan_poli.flatMap((tPoli) =>
        tPoli.list_komponen_tarif.map((komponen) => ({
          tindakan_uuid: tPoli.tindakan_uuid,
          ...komponen,
          faskes_uuid,
          tarif_uuid,
        }))
      );

      const tarifLab =
        tarif_lab && tarif.is_mcu
          ? tarif_lab.map((tLab) => ({
              ...tLab,
              faskes_uuid,
              tarif_uuid,
            }))
          : [];
      await Promise.all([
        ...unitPelayanan.map((pelayanan) =>
          TarifPelayananService.createTarifPelayanan(pelayanan, transaction)
        ),
        ...tarifPenjamin.map((penjamin) =>
          TarifPenjaminService.createTarifPenjamin(penjamin, transaction)
        ),
        ...tindakanPoli.map((poli) =>
          TarifKomponenTindakanPoliService.createTarifKomponenTindakanPoli(
            poli,
            transaction
          )
        ),
        ...tarifLab.map((lab) =>
          TarifLabService.createTarifLab(lab, transaction)
        ),
      ]);

      return successResponse(messageSuccessSave);
    });
  }

  static async createTarifRuangan(data) {
    return db.transaction(async (transaction) => {
      const validationResult = ZodValidator.validate(
        TarifValidation.CREATE_RUANGAN,
        data
      );
      if (validationResult.errors) {
        throw new ValidationException({ errors: validationResult.errors });
      }
      const existingCodeTarif = await TarifRepository.findTarifByCode(
        data.code
      );
      if (existingCodeTarif) {
        throw new ConflictException();
      }

      const tarif = {
        faskes_uuid: data.faskes_uuid,
        jenis_tarif: data.jenis_tarif,
        code: data.code,
        unit_pelayanan: data.unit_pelayanan,
        ruangan_uuid: data.ruangan_uuid,
        status: data.status ?? true,
        tarif_penjamin: data.tarif_penjamin ?? [],
      };

      const { uuid: tarif_uuid, faskes_uuid } = await TarifRepository.addTarif(
        tarif,
        transaction
      );

      const tarifPenjamin = tarif.tarif_penjamin.map((tPenjamin) => ({
        ...tPenjamin,
        faskes_uuid,
        tarif_uuid,
      }));

      const tarifRuangan = {
        ruangan_uuid: tarif.ruangan_uuid,
        faskes_uuid,
        tarif_uuid,
      };
      const tarifPelayanan = {
        unit_pelayanan: tarif.unit_pelayanan,
        faskes_uuid,
        tarif_uuid,
      };

      await Promise.all([
        ...tarifPenjamin.map((penjamin) =>
          TarifPenjaminService.createTarifPenjamin(penjamin, transaction)
        ),
        TarifRuanganService.createTarifRuangan(tarifRuangan, transaction),
        TarifPelayananService.createTarifPelayanan(tarifPelayanan, transaction),
      ]);

      return successResponse(messageSuccessSave);
    });
  }

  static async updateTarif(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      TarifValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingTarif = await TarifRepository.findTarifById(uuid);
    if (!existingTarif) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingTarif.code) {
        const existingCodeTarif = await TarifRepository.findTarifByCode(
          data.code
        );
        if (existingCodeTarif) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await TarifRepository.updateTarif(existingTarif, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllTarif(page, pageSize, name, jenis, unit, penjamin) {
    const filters = { name, unit, penjamin };
    let result = await this.getAllGroupedTarifData(jenis, filters);

    // Apply additional filtering here if needed
    if (name) {
      result = result.filter((tarif) =>
        tarif.name.toLowerCase().includes(name.toLowerCase())
      );
    }

    if (unit) {
      result = result.filter((tarif) =>
        tarif.pelayanan.some(
          (p) => p.unit_pelayanan === parseInt(unit) // Filter berdasarkan unit_pelayanan yang berupa angka
        )
      );
    }

    if (penjamin) {
      result = result.filter((tarif) =>
        tarif.penjamin.some(
          (p) => p.penjamin_uuid === penjamin // Bandingkan langsung dengan penjamin_uuid
        )
      );
    }

    const totalItems = result.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = page * pageSize;
    const paginatedResult = result.slice(startIndex, endIndex);
    const paginationInfo = {
      page: page,
      page_size: pageSize,
      total: totalItems,
    };

    return Result.responseWithPaginate(
      messageSuccessShow,
      paginationInfo,
      paginatedResult
    );
  }

  static async groupTarifData(
    tarifList = [],
    pelayananList = [],
    penjaminList = [],
    ruanganList = [],
    labList = []
  ) {
    const name_pelayanan = ["IGD", "Rawat Jalan", "Rawat Inap"];
    const kelas_ruangan = ["kelas 1", "kelas 2", "kelas 3", "VIP", "VVIP"];

    const allPenjaminUuids = new Set(penjaminList.map((p) => p.penjamin_uuid));
    const allPenjaminModels = await PenjaminService.getAllPenjaminByUuids(
      allPenjaminUuids
    );
    const penjaminNameLookup = new Map(
      allPenjaminModels.map((p) => [p.uuid, p.name])
    );

    const allRuanganUuids = new Set(ruanganList.map((r) => r.ruangan_uuid));
    const allRuanganModels = await RuanganService.getAllRuanganByUuids(
      allRuanganUuids
    );
    const ruanganNameLookup = new Map(
      allRuanganModels.map((r) => [r.uuid, r.name])
    );

    const allKategoriRuanganUuids = new Set(
      allRuanganModels.map((r) => r.kategori_ruangan_uuid)
    );
    const allKategoriRuanganModels =
      await KategoriRuanganService.getAllKategoriRuanganByUuids(
        allKategoriRuanganUuids
      );
    const kategoriRuanganNameLookup = new Map(
      allKategoriRuanganModels.map((kr) => [kr.uuid, kr.name])
    );

    const groupedData = tarifList.map((tarif) => {
      const relatedPelayanan = pelayananList
        .filter((pelayanan) => pelayanan.tarif_uuid === tarif.uuid)
        .map((p) => ({
          unit_pelayanan_name:
            name_pelayanan[p.unit_pelayanan - 1] || "Unknown",
          unit_pelayanan: p.unit_pelayanan, // Tambahkan ini untuk menyimpan unit_pelayanan sebagai angka
        }));

      const relatedPenjamin = penjaminList
        .filter((penjamin) => penjamin.tarif_uuid === tarif.uuid)
        .map((p) => ({
          penjamin_name: penjaminNameLookup.get(p.penjamin_uuid),
          penjamin_uuid: p.penjamin_uuid,
          harga: p.harga,
        }));

      const relatedRuangan = ruanganList
        .filter((ruangan) => ruangan.tarif_uuid === tarif.uuid)
        .map((r) => {
          const ruanganModel = allRuanganModels.find(
            (rm) => rm.uuid === r.ruangan_uuid
          );
          return {
            ruangan_name: ruanganNameLookup.get(r.ruangan_uuid),
            kelas_ruangan: ruanganModel
              ? kelas_ruangan[ruanganModel.kelas_ruangan]
              : null,
            kategori_ruangan_name: ruanganModel
              ? kategoriRuanganNameLookup.get(
                  ruanganModel.kategori_ruangan_uuid
                )
              : null,
            harga: r.harga,
          };
        });

      const relatedLab = labList
        .filter((lab) => lab.tarif_uuid === tarif.uuid)
        .map((p) => ({
          tarif_lab_uuid: p.tarif_lab_uuid,
        }));

      return {
        ...tarif,
        pelayanan: relatedPelayanan ? relatedPelayanan : null,
        penjamin: relatedPenjamin ? relatedPenjamin : null,
        ruangan: relatedRuangan ? relatedRuangan : null,
        lab: relatedLab ? relatedLab : null,
      };
    });

    return groupedData;
  }

  static async getAllGroupedTarifData(jenis, filters = {}) {
    const { name, unit, penjamin } = filters;

    let resultTarif = await TarifRepository.getAllTarif(jenis, name);

    const tarifList = Utils.convertSequelizeResultToSnakeCase(resultTarif);
    const tarifUuids = resultTarif.map((tarif) => tarif.uuid);

    const resultUnitPelayanan =
      await TarifPelayananService.getTarifPelayananByTarifUuids(
        tarifUuids,
        unit
      );

    const resultPenjamin =
      await TarifPenjaminService.getTarifPenjaminByTarifUuids(
        tarifUuids,
        penjamin
      );
    const resultTarifRuangan =
      await TarifRuanganService.getTarifRuanganByTarifUuids(tarifUuids);
    const tarifLab = await TarifLabService.getTarifLabByTarifUuids(tarifUuids);

    const groupedData = await this.groupTarifData(
      tarifList,
      resultUnitPelayanan,
      resultPenjamin,
      resultTarifRuangan,
      tarifLab
    );

    return groupedData;
  }

  // static async getAllGroupedTarifData(jenis, filters = {}) {
  //   let resultTarif = null;
  //   resultTarif = await TarifRepository.getAllTarif(jenis);

  //   const tarifList = Utils.convertSequelizeResultToSnakeCase(resultTarif);
  //   const tarifUuids = resultTarif.map((tarif) => tarif.uuid);

  //   const resultUnitPelayanan =
  //     await TarifPelayananService.getTarifPelayananByTarifUuids(tarifUuids);
  //   const resultPenjamin =
  //     await TarifPenjaminService.getTarifPenjaminByTarifUuids(tarifUuids);
  //   const resultTarifRuangan =
  //     await TarifRuanganService.getTarifRuanganByTarifUuids(tarifUuids);
  //   const tarifLab = await TarifLabService.getTarifLabByTarifUuids(tarifUuids);

  //   const groupedData = await this.groupTarifData(
  //     tarifList,
  //     resultUnitPelayanan,
  //     resultPenjamin,
  //     resultTarifRuangan,
  //     tarifLab
  //   );

  //   return groupedData;
  // }

  // static async getAllGroupedTarifData(jenis, filters = {}) {
  //   let resultTarif = null;
  //   const { name, unit, penjamin, tarifIds } = filters;

  //   if (jenis == "tindakan") {
  //     resultTarif = await TarifRepository.getAllTarifTindakan(name);
  //   } else if (jenis == "ruangan") {
  //     resultTarif = await TarifRepository.getAllTarifRuangan(name);
  //   } else {
  //     resultTarif = await TarifRepository.getAllTarif(name);
  //   }

  //   const tarifUuids = resultTarif.map((tarif) => tarif.uuid);

  //   const resultUnitPelayanan =
  //     await TarifPelayananService.getTarifPelayananByTarifUuids(
  //       tarifUuids,
  //       unit
  //     );
  //   const resultPenjamin =
  //     await TarifPenjaminService.getTarifPenjaminByTarifUuids(
  //       tarifUuids,
  //       penjamin
  //     );
  //   const resultTarifRuangan =
  //     await TarifRuanganService.getTarifRuanganByTarifUuids(tarifUuids);
  //   const tarifLab = await TarifLabService.getTarifLabByTarifUuids(tarifUuids);

  //   const tarifList = Utils.convertSequelizeResultToSnakeCase(resultTarif);

  //   const groupedData = await this.groupTarifData(
  //     tarifList,
  //     resultUnitPelayanan,
  //     resultPenjamin,
  //     resultTarifRuangan,
  //     tarifLab
  //   );

  //   return groupedData;
  // }

  static async getAllTarifAktif() {
    const result = await TarifRepository.getAllTarifAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportTarif() {
    const result = await TarifRepository.exportTarif();
    return successResponse(messageSuccessExport, result);
  }

  static async getTarifById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const tarif = await TarifRepository.findTarifById(uuid);
    if (!tarif) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, tarif);
  }

  static async searchTarif(query, page, pageSize) {
    const result = await TarifRepository.searchTarif(query, page, pageSize);
    return successResponse(messageSuccessShow, result.tarifList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteTarif(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }
    const existingTarif = await TarifRepository.findTarifById(uuid);
    if (!existingTarif) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await TarifRepository.deleteTarif(existingTarif);
    return successResponse(messageSuccessDelete);
  }
}
