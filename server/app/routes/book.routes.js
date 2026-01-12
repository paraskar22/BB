module.exports = (app) => {
  const books = require("../controllers/book.controller.js");

  var router = require("express").Router();

  // GET /api/book/ → Get all books
  router.get("/", books.getAllBooks);

  // GET /api/book/:id → Get a specific book
  router.get("/:id", books.getBookById);

  // POST /api/book/ → Create a new book
  router.post("/", books.createBook);

  // PUT /api/book/:id → Update book details
  router.put("/:id", books.updateBook);

  // DELETE /api/book/:id → Delete a book
  router.delete("/:id", books.deleteBook);

  // Mount all routes under /api/book
  app.use("/api/book", router);
};
