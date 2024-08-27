import deleteFile from "../helpers/delete-file.js";
import NotFoundException from "../errors/notfound-exception.js";
import ActionMenuService from "../services/action_menu_service.js";

export default class ActionMenuController {
  static async createActionMenu(req, res, nextFunction) {
    try {
      const newActionMenu = await ActionMenuService.createActionMenu(req.body);
      res.status(201).json(newActionMenu);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateActionMenu(req, res, nextFunction) {
    try {
      const updatedActionMenu = await ActionMenuService.updateActionMenu(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedActionMenu);
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async getAllActionMenu(req, res, nextFunction) {
    try {
      const page = req.query.page;
      const pageSize = req.query.limit;
      const query = req.query.name;

      if (query) {
        const listActionMenu = await ActionMenuService.searchActionMenu(
          query,
          page,
          pageSize
        );
        res.status(200).json(listActionMenu);
      } else {
        const listActionMenu = await ActionMenuService.getAllActionMenu(
          page,
          pageSize
        );
        res.status(200).json(listActionMenu);
      }
    } catch (error) {
      console.log(error);
      nextFunction(error);
    }
  }

  static async importActionMenu(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }

      const result = await ActionMenuService.importActionMenu(req.file.path);

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }

      nextFunction(error);
    }
  }

  static async exportActionMenu(req, res, nextFunction) {
    try {
      const data = await ActionMenuService.exportActionMenu();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllActionMenuAktif(req, res, nextFunction) {
    try {
      const listActionMenu = await ActionMenuService.getAllActionMenuAktif();
      res.status(200).json(listActionMenu);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getActionMenuById(req, res, nextFunction) {
    try {
      const result = await ActionMenuService.getActionMenuById(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteActionMenu(req, res, nextFunction) {
    try {
      const result = await ActionMenuService.deleteActionMenu(req.params.uuid);
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async restoreActionMenu(req, res, nextFunction) {
    try {
      await ActionMenuService.restoreActionMenu(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      nextFunction(error);
    }
  }
}
