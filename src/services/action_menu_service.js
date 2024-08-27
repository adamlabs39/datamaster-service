import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ActionMenuValidation from "../validations/action_menu-validation.js";
import ActionMenuRepository from "../repositories/action_menu-repository.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class ActionMenuService {
  // Create a new ActionMenu
  static async createActionMenu(data) {
    const validationResult = ZodValidator.validate(
      ActionMenuValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ error: validationResult.errors });
    }

    const existingActionMenu = await ActionMenuRepository.findActionMenuByCode(
      data.code
    );

    if (existingActionMenu) {
      throw new ConflictException();
    }

    await ActionMenuRepository.addActionMenu(data);
    return successResponse("Data berhasil disimpan");
  }

  // Update a ActionMenu by UUID
  static async updateActionMenu(uuid, data) {
    const validationResult = ZodValidator.validate(
      ActionMenuValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ error: validationResult.errors });
    }

    const existingActionMenu = await ActionMenuRepository.findActionMenuById(
      uuid
    );

    if (!existingActionMenu) {
      throw new NotFoundException();
    }

    if (data.code) {
      if (data.code != existingActionMenu.code) {
        const codeActionMenu = await ActionMenuRepository.findActionMenuByCode(
          data.code
        );
        if (codeActionMenu) {
          throw new ConflictException();
        }
      }
    }

    await ActionMenuRepository.updateActionMenu(existingActionMenu, data);
    return successResponse("Data berhasil diedit");
  }

  // Get all ActionMenu
  static async getAllActionMenu(page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await ActionMenuRepository.getAllActionMenu(pages, limit);
    return successResponse("Data berhasil ditampilkan", result.actionMenuList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }
  // Get all ActionMenu
  static async getAllActionMenuAktif() {
    const result = await ActionMenuRepository.getAllActionMenuAktif();
    return successResponse("Data berhasil ditampilkan", result);
  }

  // Find a ActionMenu by UUID
  static async getActionMenuById(uuid) {
    const result = await ActionMenuRepository.findActionMenuById(uuid);
    return successResponse("Data berhasil ditampilkan", result);
  }

  // Export all ActionMenu
  static async exportActionMenu() {
    const result = await ActionMenuRepository.exportActionMenu();
    return successResponse("Data berhasil di export", result);
  }

  static async importActionMenu(filePath) {
    let dataValid = [];
    let error = [];

    try {
      // Membaca file dari disk
      const fileBuffer = await fs.readFile(filePath);

      // Mengurai file Excel yang diterima sebagai buffer
      const data = xlsx.parse(fileBuffer);

      // check banyak sheet
      // for (let s = 0; s < data.length; s++) {
      // check data sheet 0
      for (let i = 1; i < data[0].data.length; i++) {
        const no = data[0].data[i][0];
        const kode = data[0].data[i][1];
        const nama = data[0].data[i][2];
        const status = data[0].data[i][3];

        // validate data
        if (!kode || kode == undefined) {
          error.push("Kode ActionMenu Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!nama || nama == undefined) {
          error.push("Nama ActionMenu Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status ActionMenu Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({ code: kode, name: nama, status: status });
      }
      // }

      if (error.length > 0) {
        return {
          message: "Import data gagal",
          total_error: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`Error: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        ActionMenuValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }
    // Proses data yang valid
    for (let i = 0; i < dataValidZod.length; i++) {
      await ActionMenuRepository.addActionMenu(dataValidZod[i]);
    }

    // Mengembalikan respons dengan informasi sukses dan error
    return successResponse("Data berhasil di import");
  }

  // Search a ActionMenu by Name
  static async searchActionMenu(query, page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await ActionMenuRepository.searchActionMenu(
      query,
      pages,
      limit
    );

    return successResponse("Data berhasil ditampilkan", result.actionMenuList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Delete a ActionMenu by UUID
  static async deleteActionMenu(uuid) {
    const dataActionMenu = await ActionMenuRepository.findActionMenuById(uuid);

    if (!dataActionMenu) {
      throw new NotFoundException("Data gagal dihapus");
    }
    await ActionMenuRepository.deleteActionMenu(dataActionMenu);
    return successResponse("Data berhasil dihapus");
  }

  static async restoreActionMenu(uuid) {
    const result = await ActionMenuRepository.restoreActionMenu(uuid);
    return result;
  }
}
