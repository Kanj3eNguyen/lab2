const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use(
    createProxyMiddleware(["/user/", "/photosOfUser/", "/images/"], {
      target: process.env.PHOTO_API_URL || "http://127.0.0.1:8081",
      changeOrigin: true,
    })
  );
};
