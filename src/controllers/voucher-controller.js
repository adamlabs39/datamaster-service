import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import VoucherService from "../services/voucher-service.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
  messageErrorOnlyExcel,
} from "../validations/message-validation-error.js";
import path from "path";
import BadRequestException from "../errors/bad_request-exception.js";

export default class VoucherController {
  static async createVoucher(req, res, nextFunction) {
    try {
      const body = {
        ...req.body,
        faskes_uuid: req.author.faskesUuid ?? faskes_uuid_dummy,
      };
      const result = await VoucherService.createVoucher(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateVoucher(req, res, nextFunction) {
    try {
      const result = await VoucherService.updateVoucher(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllVoucher(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const name = req.query.name;

      const result = await VoucherService.getAllVoucher(name, page, pageSize);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
  static async getAllVoucherAktif(req, res, nextFunction) {
    try {
      const result = await VoucherService.getAllVoucherAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importVoucher(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound,
          404
        );
      }
      const ext = path.extname(req.file.originalname).toLowerCase();
      if (ext !== ".xls" && ext !== ".xlsx") {
        throw new BadRequestException(
          messageErrorImport,
          messageErrorOnlyExcel
        );
      }
      const result = await VoucherService.importVoucher(
        req.author.faskesUuid ?? faskes_uuid_dummy,
        req.file.path
      );
      await deleteFile(req.file.path);
      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportVoucher(req, res, nextFunction) {
    try {
      const result = await VoucherService.exportVoucher();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getVoucherById(req, res, nextFunction) {
    try {
      const result = await VoucherService.getVoucherById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteVoucher(req, res, nextFunction) {
    try {
      const result = await VoucherService.deleteVoucher(req.params.uuid);
      res.status(200).send(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
