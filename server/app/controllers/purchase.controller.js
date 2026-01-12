const BookPurchase = require("../models/bookpurchase.model.js");

// Make a book purchase
exports.createPurchase = (req, res) => {
  // Validate request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  // Create a purchase object
  const purchase = new BookPurchase({
    user_id: req.body.user_id,
    book_id: req.body.book_id,
  });

  // Save purchase in the database
  BookPurchase.create(purchase, (err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the purchase.",
      });
    } else {
      res.send(data);
    }
  });
};

// Retrieve all purchases
exports.getAllPurchases = (req, res) => {
  BookPurchase.getAll((err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving purchases.",
      });
    } else {
      res.send(data);
    }
  });
};

// Find a single purchase by id
exports.getPurchaseById = (req, res) => {
  BookPurchase.findById(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Purchase with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Error retrieving purchase with id ${req.params.id}`,
        });
      }
    } else {
      res.send(data);
    }
  });
};
