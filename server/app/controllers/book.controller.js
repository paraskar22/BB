const Book = require("../models/book.model.js");

// Create a new book
exports.createBook = (req, res) => {
  // Validate request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  // Create a book object
  const book = new Book({
    title: req.body.title,
    genre: req.body.genre,
    publication_year: req.body.publication_year,
    author_id: req.body.author_id,
  });

  // Save book in the database
  Book.create(book, (err, data) => {
    if (err) {
      res.status(500).send({
        message: err.message || "Some error occurred while creating the Book.",
      });
    } else {
      res.send(data);
    }
  });
};

// Retrieve all books
exports.getAllBooks = (req, res) => {
  Book.getAll((err, data) => {
    if (err) {
      res.status(500).send({
        message: err.message || "Some error occurred while retrieving books.",
      });
    } else {
      res.send(data);
    }
  });
};

// Find a single book by id
exports.getBookById = (req, res) => {
  Book.findById(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Book with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Error retrieving Book with id ${req.params.id}`,
        });
      }
    } else {
      res.send(data);
    }
  });
};

// Update a book
exports.updateBook = (req, res) => {
  // Validate Request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  Book.updateById(
    req.params.id,
    new Book({
      title: req.body.title,
      genre: req.body.genre,
      publication_year: req.body.publication_year,
      author_id: req.body.author_id,
    }),
    (err, data) => {
      if (err) {
        if (err.kind === "not_found") {
          res.status(404).send({
            message: `Book with id ${req.params.id} not found.`,
          });
        } else {
          res.status(500).send({
            message: `Error updating Book with id ${req.params.id}`,
          });
        }
      } else {
        res.send(data);
      }
    }
  );
};

// Delete a book
exports.deleteBook = (req, res) => {
  Book.remove(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Book with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Could not delete Book with id ${req.params.id}`,
        });
      }
    } else {
      res.send({ message: `Book was deleted successfully!` });
    }
  });
};
