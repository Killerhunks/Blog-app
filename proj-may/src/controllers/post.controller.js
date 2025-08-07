import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Tweet } from "../models/tweet.model.js";
import { Like } from "../models/like.model.js";
import mongoose from "mongoose";

const createPost = asyncHandler(async (req, res) => {
    const { content } = req.body;

    if (!content || content.trim() === "") {
        throw new ApiError(400, "Post content is required");
    }

    const post = await Tweet.create({
        content: content.trim(),
        owner: req.user._id
    });

    if (!post) {
        throw new ApiError(500, "Something went wrong while creating the post");
    }

    return res.status(201).json(
        new ApiResponse(201, post, "Post created successfully")
    );
});
const deletePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;

    if (!postId || !mongoose.isValidObjectId(postId)) {
        throw new ApiError(400, "Valid post ID is required");
    }

    const post = await Tweet.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found");
    }

    if (post.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You can only delete your own posts");
    }
    await Like.deleteMany({ tweet: postId });

    await Tweet.findByIdAndDelete(postId);

    return res.status(200).json(
        new ApiResponse(200, {}, "Post deleted successfully")
    );
});

const togglePostLike = asyncHandler(async (req, res) => {
    const { postId } = req.params;

    if (!postId || !mongoose.isValidObjectId(postId)) {
        throw new ApiError(400, "Valid post ID is required");
    }

    const post = await Tweet.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found");
    }
    const existingLike = await Like.findOne({
        tweet: postId,
        likedBy: req.user._id
    });

    let isLiked;
    let message;

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id);
        isLiked = false;
        message = "Post unliked successfully";
    } else {
        await Like.create({
            tweet: postId,
            likedBy: req.user._id
        });
        isLiked = true;
        message = "Post liked successfully";
    }

    // Get updated like count
    const likeCount = await Like.countDocuments({ tweet: postId });

    return res.status(200).json(
        new ApiResponse(200, { isLiked, likeCount }, message)
    );
});
const getAllPosts = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10 } = req.query;

    const posts = await Tweet.aggregate([
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            userName: 1,
                            fullName: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "tweet",
                as: "likes"
            }
        },
        {
            $lookup: {
                from: "comments",
                localField: "_id",
                foreignField: "video", // Using video field for post reference
                as: "comments"
            }
        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                },
                likeCount: {
                    $size: "$likes"
                },
                commentCount: {
                    $size: "$comments"
                },
                isLiked: {
                    $cond: {
                        if: {
                            $in: [req.user._id, "$likes.likedBy"]
                        },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                content: 1,
                owner: 1,
                likeCount: 1,
                commentCount: 1,
                isLiked: 1,
                createdAt: 1,
                updatedAt: 1
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $skip: (page - 1) * limit
        },
        {
            $limit: parseInt(limit)
        }
    ]);

    return res.status(200).json(
        new ApiResponse(200, posts, "Posts fetched successfully")
    );
});


const getUserPosts = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!userId || !mongoose.isValidObjectId(userId)) {
        throw new ApiError(400, "Valid user ID is required");
    }

    const posts = await Tweet.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(userId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            userName: 1,
                            fullName: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "tweet",
                as: "likes"
            }
        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                },
                likeCount: {
                    $size: "$likes"
                },
                isLiked: {
                    $cond: {
                        if: {
                            $in: [req.user._id, "$likes.likedBy"]
                        },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                content: 1,
                owner: 1,
                likeCount: 1,
                isLiked: 1,
                createdAt: 1,
                updatedAt: 1
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $skip: (page - 1) * limit
        },
        {
            $limit: parseInt(limit)
        }
    ]);

    return res.status(200).json(
        new ApiResponse(200, posts, "User posts fetched successfully")
    );
});

export {
    createPost,
    deletePost,
    togglePostLike,
    getAllPosts,
    getUserPosts
};
