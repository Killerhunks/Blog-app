import { Router } from "express";
import {
    createPost,
    deletePost,
    togglePostLike,
    getAllPosts,
    getUserPosts
} from "../controllers/post.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(createPost);

router.route("/").get(getAllPosts);

router.route("/user/:userId").get(getUserPosts);

router.route("/:postId").delete(deletePost);

router.route("/:postId/like").patch(togglePostLike);

export default router;
