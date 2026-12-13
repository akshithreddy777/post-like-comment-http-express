
const Post = require("../models/Post");


// ========================================
// 1. CREATE POST
// POST /api/posts/create
// ========================================

const createPost = async (req, res) => {
    try {
        const { title, image, video } = req.body;

        // At least one media file is required
        if (!image && !video) {
            return res.status(400).json({
                message: "Please provide an image or video"
            });
        }

        const post = await Post.create({
            title,
            image: image || "",
            video: video || "",
            userId: req.user.id
        });

        return res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 2. GET ALL POSTS
// GET /api/posts
// ========================================

const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate("userId", "name email")
            .populate("likes", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Posts fetched successfully",
            totalPosts: posts.length,
            posts
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 3. GET SINGLE POST
// GET /api/posts/:id
// ========================================

const getSinglePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate("userId", "name email")
            .populate("likes", "name")
            .populate("comments.userId", "name");

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        return res.status(200).json({
            message: "Post fetched successfully",
            post
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 4. LIKE POST
// POST /api/posts/:id/like
// ========================================

const likePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            {
                $addToSet: {
                    likes: req.user.id
                }
            },
            { new: true, runValidators: true }
        );

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        return res.status(200).json({
            message: "Post liked successfully",
            totalLikes: post.likes.length,
            likes: post.likes
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 5. UNLIKE POST
// DELETE /api/posts/:id/like
// ========================================

const unlikePost = async (req, res) => {
    try {
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            {
                $pull: {
                    likes: req.user.id
                }
            },
            { new: true }
        );

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        return res.status(200).json({
            message: "Post unliked successfully",
            totalLikes: post.likes.length
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 6. ADD COMMENT
// POST /api/posts/:id/comment
// ========================================

const addComment = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        post.comments.push({
            userId: req.user.id,
            text: text.trim()
        });

        await post.save();

        return res.status(201).json({
            message: "Comment added successfully",
            comments: post.comments
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 7. DELETE COMMENT
// DELETE /api/posts/:id/comment/:commentId
// ========================================

const deleteComment = async (req, res) => {
    try {
        const { id, commentId } = req.params;

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const comment = post.comments.id(commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        const isCommentOwner =
            comment.userId.toString() === req.user.id;

        const isPostOwner =
            post.userId.toString() === req.user.id;

        if (!isCommentOwner && !isPostOwner) {
            return res.status(403).json({
                message: "Not authorized to delete this comment"
            });
        }

        post.comments.pull(commentId);

        await post.save();

        return res.status(200).json({
            message: "Comment deleted successfully",
            comments: post.comments
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 8. DELETE POST
// DELETE /api/posts/:id
// ========================================

const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.userId.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete your own posts"
            });
        }

        await Post.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: "Post deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// ========================================
// 9. UPDATE POST
// PUT /api/posts/:id
// ========================================

const updatePost = async (req, res) => {
    try {
        const { title, image, video } = req.body;

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.userId.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only update your own posts"
            });
        }

        if (title !== undefined) post.title = title;
        if (image !== undefined) post.image = image;
        if (video !== undefined) post.video = video;

        await post.save();

        return res.status(200).json({
            message: "Post updated successfully",
            post
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createPost,
    getAllPosts,
    getSinglePost,
    likePost,
    unlikePost,
    addComment,
    deleteComment,
    deletePost,
    updatePost
};
