import express from 'express';
import UserController from "../controllers/user-controller.js"

const userRouter = express.Router();
userRouter.post(`/user`, UserController.create);
userRouter.put(`/user/:uuid`, UserController.update);
userRouter.get(`/user`, UserController.findAll);
userRouter.get(`/user/deleted`, UserController.findAllDeleted);
userRouter.delete(`/user/:uuid`, UserController.delete);
userRouter.get(`/user/:uuid/user-role`, UserController.findByUuidIncludeRole);
userRouter.patch(`/user/:uuid`, UserController.updatePassword);
userRouter.post(`/user/import`, UserController.import);
userRouter.get(`/user/export`, UserController.export);

export default userRouter;