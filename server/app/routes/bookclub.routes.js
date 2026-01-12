module.exports = (app) => {
  const bookclubs = require("../controllers/bookclub.controller.js");

  var router = require("express").Router();

  // GET /api/bookclub/ → Get all book clubs
  router.get("/", bookclubs.getAllBookClubs);

  // GET /api/bookclub/:id → Get a specific book club
  router.get("/:id", bookclubs.getBookClubById);

  // POST /api/bookclub/ → Create a book club
  router.post("/", bookclubs.createBookClub);

  // PUT /api/bookclub/:id → Update a book club
  router.put("/:id", bookclubs.updateBookClub);

  // DELETE /api/bookclub/:id → Delete a book club
  router.delete("/:id", bookclubs.deleteBookClub);

  // Mount all routes under /api/bookclub
  app.use("/api/bookclub", router);
};
