const BookClub = require("../models/bookclub.model.js");

// Create a new book club
exports.createBookClub = (req, res) => {
  // Validate request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  // Create a book club object
  const bookClub = new BookClub({
    club_name: req.body.club_name,
    created_by: req.body.created_by,
  });

  // Save book club in the database
  BookClub.create(bookClub, (err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the Book Club.",
      });
    } else {
      res.send(data);
    }
  });
};

// Retrieve all book clubs
exports.getAllBookClubs = (req, res) => {
  BookClub.getAll((err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving book clubs.",
      });
    } else {
      res.send(data);
    }
  });
};

// Find a single book club by id
exports.getBookClubById = (req, res) => {
  BookClub.findById(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Book Club with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Error retrieving Book Club with id ${req.params.id}`,
        });
      }
    } else {
      res.send(data);
    }
  });
};

// Update a book club
exports.updateBookClub = (req, res) => {
  // Validate Request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  BookClub.updateById(
    req.params.id,
    new BookClub({
      club_name: req.body.club_name,
      created_by: req.body.created_by,
    }),
    (err, data) => {
      if (err) {
        if (err.kind === "not_found") {
          res.status(404).send({
            message: `Book Club with id ${req.params.id} not found.`,
          });
        } else {
          res.status(500).send({
            message: `Error updating Book Club with id ${req.params.id}`,
          });
        }
      } else {
        res.send(data);
      }
    }
  );
};

// Delete a book club
exports.deleteBookClub = (req, res) => {
  BookClub.remove(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Book Club with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Could not delete Book Club with id ${req.params.id}`,
        });
      }
    } else {
      res.send({ message: `Book Club was deleted successfully!` });
    }
  });
};
