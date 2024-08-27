import { Router } from "express";
import multer from "multer";
import ActionMenuController from "../controllers/action_menu-controller.js";

const actionMenuRouter = Router();
const upload = multer({ dest: "src/uploads/" });

actionMenuRouter.post("/action_menu", ActionMenuController.createActionMenu);
actionMenuRouter.put(
  "/action_menu/:uuid",
  ActionMenuController.updateActionMenu
);
actionMenuRouter.get("/action_menu", ActionMenuController.getAllActionMenu);
actionMenuRouter.get(
  "/action_menu/export",
  ActionMenuController.exportActionMenu
);
actionMenuRouter.post(
  "/action_menu/import",
  upload.single("file"),
  ActionMenuController.importActionMenu
);
actionMenuRouter.get(
  "/action_menu/:uuid",
  ActionMenuController.getActionMenuById
);
actionMenuRouter.delete(
  "/action_menu/:uuid",
  ActionMenuController.deleteActionMenu
);

export default actionMenuRouter;
