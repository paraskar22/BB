const ReadingProgress = require("../models/readingprogress.model.js");

// Start reading a book (create reading progress)
exports.createProgress = (req, res) => {
  // Validate request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  // Create a reading progress object
  const progress = new ReadingProgress({
    user_id: req.body.user_id,
    book_id: req.body.book_id,
    page_number: req.body.page_number || 1,
    status: req.body.status || "In Progress",
  });

  // Save reading progress in the database
  ReadingProgress.create(progress, (err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message ||
          "Some error occurred while creating the reading progress.",
      });
    } else {
      res.send(data);
    }
  });
};

// Retrieve all reading progress records
exports.getAllProgress = (req, res) => {
  ReadingProgress.getAll((err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message ||
          "Some error occurred while retrieving reading progress records.",
      });
    } else {
      res.send(data);
    }
  });
};

// Find a single reading progress record by id
exports.getProgressById = (req, res) => {
  ReadingProgress.findById(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Reading progress record with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Error retrieving reading progress with id ${req.params.id}`,
        });
      }
    } else {
      res.send(data);
    }
  });
};

// Update reading progress
exports.updateProgress = (req, res) => {
  // Validate Request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  ReadingProgress.updateById(
    req.params.id,
    new ReadingProgress({
      user_id: req.body.user_id,
      book_id: req.body.book_id,
      page_number: req.body.page_number,
      status: req.body.status,
    }),
    (err, data) => {
      if (err) {
        if (err.kind === "not_found") {
          res.status(404).send({
            message: `Reading progress with id ${req.params.id} not found.`,
          });
        } else {
          res.status(500).send({
            message: `Error updating reading progress with id ${req.params.id}`,
          });
        }
      } else {
        res.send(data);
      }
    }
  );
};

// Delete reading progress
exports.deleteProgress = (req, res) => {
  ReadingProgress.remove(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Reading progress with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Could not delete reading progress with id ${req.params.id}`,
        });
      }
    } else {
      res.send({ message: `Reading progress was deleted successfully!` });
    }
  });
};
