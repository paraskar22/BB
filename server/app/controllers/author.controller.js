const Author = require("../models/author.model.js");

// Create a new author
exports.createAuthor = (req, res) => {
  // Validate request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  // Create an author object
  const author = new Author({
    name: req.body.name,
  });

  // Save author in the database
  Author.create(author, (err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Author.",
      });
    } else {
      res.send(data);
    }
  });
};

// Retrieve all authors
exports.getAllAuthors = (req, res) => {
  Author.getAll((err, data) => {
    if (err) {
      res.status(500).send({
        message: err.message || "Some error occurred while retrieving authors.",
      });
    } else {
      res.send(data);
    }
  });
};

// Find a single author by id
exports.getAuthorById = (req, res) => {
  Author.findById(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Author with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Error retrieving Author with id ${req.params.id}`,
        });
      }
    } else {
      res.send(data);
    }
  });
};

// Update an author
exports.updateAuthor = (req, res) => {
  // Validate Request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  Author.updateById(
    req.params.id,
    new Author({
      name: req.body.name,
    }),
    (err, data) => {
      if (err) {
        if (err.kind === "not_found") {
          res.status(404).send({
            message: `Author with id ${req.params.id} not found.`,
          });
        } else {
          res.status(500).send({
            message: `Error updating Author with id ${req.params.id}`,
          });
        }
      } else {
        res.send(data);
      }
    }
  );
};

// Delete an author
exports.deleteAuthor = (req, res) => {
  Author.remove(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Author with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Could not delete Author with id ${req.params.id}`,
        });
      }
    } else {
      res.send({ message: `Author was deleted successfully!` });
    }
  });
};
