import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import VoucherService from "../services/voucher-service.js";

export default class VoucherController {
  static async createVoucher(req, res, nextFunction) {
    try {
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };
      const newVoucher = await VoucherService.createVoucher(body);
      res.status(201).json(newVoucher);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateVoucher(req, res, nextFunction) {
    try {
      const updatedVoucher = await VoucherService.updateVoucher(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedVoucher);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllVoucher(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      if (query) {
        const voucherList = await VoucherService.searchVoucher(
          query,
          page,
          pageSize
        );
        res.status(200).json(voucherList);
      } else {
        const voucherList = await VoucherService.getAllVoucher(page, pageSize);
        res.status(200).json(voucherList);
      }
    } catch (error) {
      nextFunction(error);
    }
  }
  static async getAllVoucherAktif(req, res, nextFunction) {
    try {
      const voucherList = await VoucherService.getAllVoucherAktif();
      res.status(200).json(voucherList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importVoucher(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await VoucherService.importVoucher(req.file.path);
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
      const data = await VoucherService.exportVoucher();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getVoucherById(req, res, nextFunction) {
    try {
      const voucher = await VoucherService.getVoucherById(req.params.uuid);
      res.status(200).json(voucher);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteVoucher(req, res, nextFunction) {
    try {
      const voucher = await VoucherService.deleteVoucher(req.params.uuid);
      res.status(200).send(voucher);
    } catch (error) {
      nextFunction(error);
    }
  }
}
