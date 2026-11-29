const express = require("express");
const path = require("node:path");
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const app = express();
const clientBuild = path.join(__dirname, "..", "photo-sharing-client", "build");

app.use(cors());
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/images", express.static(path.join(__dirname, "images")));
app.use(express.static(clientBuild));

app.get(["/users", "/users/:userId", "/photos/:userId", "/photos/:userId/:photoId", "/comments/:userId"], (_request, response) => {
  response.sendFile(path.join(clientBuild, "index.html"));
});

app.get("/", (_request, response) => {
  response.json({ message: "Hello from photo-sharing app API!" });
});

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error);
  if (error.status >= 400 && error.status < 500) {
    return response.status(error.status).json({ message: "Resource unavailable." });
  }
  console.error(error.message);
  response.status(500).json({ message: "Unable to load data." });
});

dbConnect()
  .then(() => {
    const port = process.env.PORT || 8081;
    app.listen(port, "127.0.0.1", () => console.log("Photo Sharing: http://127.0.0.1:%s", port));
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exitCode = 1;
  });
