
const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createPost,
    getAllPosts,
    getSinglePost,
    likePost,
    unlikePost,
    addComment,
    deleteComment,
    deletePost,
    updatePost
} = require("../controllers/postcontroller");


// GET ALL POSTS (Public)
router.get("/", getAllPosts);

// GET SINGLE POST (Public)
router.get("/:id", getSinglePost);


// CREATE POST (Protected)
router.post("/create", authMiddleware, createPost);

// LIKE POST (Protected)
router.post("/:id/like", authMiddleware, likePost);

// UNLIKE POST (Protected)
router.delete("/:id/like", authMiddleware, unlikePost);

// ADD COMMENT (Protected)
router.post("/:id/comment", authMiddleware, addComment);

// DELETE COMMENT (Protected)
router.delete(
    "/:id/comment/:commentId",
    authMiddleware,
    deleteComment
);

// UPDATE POST (Protected)
router.put("/:id", authMiddleware, updatePost);

// DELETE POST (Protected)
router.delete("/:id", authMiddleware, deletePost);


module.exports = router;
