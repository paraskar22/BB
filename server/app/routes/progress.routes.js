module.exports = (app) => {
  const progress = require("../controllers/progress.controller.js");

  var router = require("express").Router();

  // GET /api/progress/ → Get all reading progress
  router.get("/", progress.getAllProgress);

  // GET /api/progress/:id → Get a specific progress record
  router.get("/:id", progress.getProgressById);

  // POST /api/progress/ → Start reading a book
  router.post("/", progress.createProgress);

  // PUT /api/progress/:id → Update reading progress
  router.put("/:id", progress.updateProgress);

  // DELETE /api/progress/:id → Delete reading progress
  router.delete("/:id", progress.deleteProgress);

  // Mount all routes under /api/progress
  app.use("/api/progress", router);
};
