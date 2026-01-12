module.exports = (app) => {
  const authors = require("../controllers/author.controller.js");

  var router = require("express").Router();

  // GET /api/author/ → Get all authors
  router.get("/", authors.getAllAuthors);

  // GET /api/author/:id → Get a specific author
  router.get("/:id", authors.getAuthorById);

  // POST /api/author/ → Create a new author
  router.post("/", authors.createAuthor);

  // PUT /api/author/:id → Update author info
  router.put("/:id", authors.updateAuthor);

  // DELETE /api/author/:id → Delete an author
  router.delete("/:id", authors.deleteAuthor);

  // Mount all routes under /api/author
  app.use("/api/author", router);
};
