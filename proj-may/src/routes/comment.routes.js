import { Router } from "express";
import {
    addComment,
    getPostComments,
    deleteComment
} from "../controllers/comment.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

// Add comment to post
router.route("/:postId").post(addComment);

// Get comments for post
router.route("/:postId").get(getPostComments);

// Delete comment
router.route("/delete/:commentId").delete(deleteComment);

export default router;
