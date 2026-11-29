const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ message: "Invalid user ID." });
  }

  const [userExists, photos] = await Promise.all([
    User.exists({ _id: id }),
    Photo.find({ user_id: id })
      .select("_id user_id file_name date_time comments._id comments.comment comments.date_time comments.user_id")
      .sort({ date_time: 1, _id: 1 })
      .lean(),
  ]);
  if (!userExists) {
    return response.status(400).json({ message: "No user exists with that ID." });
  }

  const authorIds = new Set();
  for (const { comments = [] } of photos) {
    for (const comment of comments) {
      if (comment.user_id) authorIds.add(String(comment.user_id));
    }
  }
  const authors = await User.find({ _id: { $in: [...authorIds] } })
    .select("_id first_name last_name")
    .lean();
  const authorsById = new Map(authors.map((author) => [String(author._id), author]));

  response.json(photos.map(({ comments = [], ...photo }) => ({
    ...photo,
    comments: comments.map(({ user_id, ...comment }) => ({
      ...comment,
      user: authorsById.get(String(user_id)) ?? null,
    })),
  })));
});

module.exports = router;
