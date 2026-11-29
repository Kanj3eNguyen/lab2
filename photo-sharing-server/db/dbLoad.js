const mongoose = require("mongoose");
const dbConnect = require("./dbConnect");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");
const models = require("../modelData/models");

function insertSample(document) {
  const { _id, ...fields } = document;
  return { updateOne: { filter: { _id }, update: { $setOnInsert: fields }, upsert: true } };
}

async function dbLoad() {
  await dbConnect();

  const users = models.userListModel();
  await User.bulkWrite(users.map(insertSample));

  const photos = users.flatMap(({ _id }) => models.photoOfUserModel(_id));
  await Photo.bulkWrite(photos.map(({ _id, file_name, date_time, user_id, comments = [] }) =>
    insertSample({
      _id,
      file_name,
      date_time,
      user_id,
      comments: comments.map((comment) => ({
        _id: comment._id,
        comment: comment.comment,
        date_time: comment.date_time,
        user_id: comment.user._id,
      })),
    })
  ));

  await SchemaInfo.bulkWrite([insertSample({ _id: models.schemaInfo()._id, version: "1.0" })]);
  console.log("Seeded %d users and %d photos in %s.", users.length, photos.length, mongoose.connection.name);
}

dbLoad()
  .catch((error) => {
    console.error("Could not seed the Lab 2 database:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
