const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

router.get("/list", async (_request, response) => {
  const users = await User.find().select("_id first_name last_name").lean();
  response.json(users);
});

router.get("/counts", async (_request, response) => {
  const [users, photoTotals, commentTotals] = await Promise.all([
    User.find().select("_id").lean(),
    Photo.aggregate([{ $group: { _id: "$user_id", count: { $sum: 1 } } }]),
    Photo.aggregate([
      { $unwind: "$comments" },
      { $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
    ]),
  ]);

  const photosByUser = new Map(photoTotals.map(({ _id, count }) => [String(_id), count]));
  const commentsByUser = new Map(commentTotals.map(({ _id, count }) => [String(_id), count]));
  response.json(users.map(({ _id }) => ({
    _id,
    photo_count: photosByUser.get(String(_id)) ?? 0,
    comment_count: commentsByUser.get(String(_id)) ?? 0,
  })));
});

router.get("/:id/comments", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ message: "Invalid user ID." });
  }

  const authorId = new mongoose.Types.ObjectId(id);
  const [userExists, comments] = await Promise.all([
    User.exists({ _id: authorId }),
    Photo.aggregate([
      { $match: { "comments.user_id": authorId } },
      { $unwind: "$comments" },
      { $match: { "comments.user_id": authorId } },
      { $sort: { "comments.date_time": -1, "comments._id": 1 } },
      {
        $project: {
          _id: "$comments._id",
          comment: "$comments.comment",
          date_time: "$comments.date_time",
          photo: { _id: "$_id", user_id: "$user_id", file_name: "$file_name" },
        },
      },
    ]),
  ]);
  if (!userExists) {
    return response.status(400).json({ message: "No user exists with that ID." });
  }

  response.json(comments);
});

router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ message: "Invalid user ID." });
  }

  const user = await User.findById(id)
    .select("_id first_name last_name location description occupation")
    .lean();
  if (!user) {
    return response.status(400).json({ message: "No user exists with that ID." });
  }

  response.json(user);
});

module.exports = router;
