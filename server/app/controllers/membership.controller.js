const ClubMembership = require("../models/clubmembership.model.js");

// Add user to a book club
exports.addMembership = (req, res) => {
  // Validate request
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
    return;
  }

  // Create a membership object
  const membership = new ClubMembership({
    user_id: req.body.user_id,
    club_id: req.body.club_id,
  });

  // Save membership in the database
  ClubMembership.create(membership, (err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while creating the membership.",
      });
    } else {
      res.send(data);
    }
  });
};

// Retrieve all memberships
exports.getAllMemberships = (req, res) => {
  ClubMembership.getAll((err, data) => {
    if (err) {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving memberships.",
      });
    } else {
      res.send(data);
    }
  });
};

// Find a single membership by id
exports.getMembershipById = (req, res) => {
  ClubMembership.findById(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Membership with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Error retrieving membership with id ${req.params.id}`,
        });
      }
    } else {
      res.send(data);
    }
  });
};

// Remove user from a book club
exports.removeMembership = (req, res) => {
  ClubMembership.remove(req.params.id, (err, data) => {
    if (err) {
      if (err.kind === "not_found") {
        res.status(404).send({
          message: `Membership with id ${req.params.id} not found.`,
        });
      } else {
        res.status(500).send({
          message: `Could not delete membership with id ${req.params.id}`,
        });
      }
    } else {
      res.send({
        message: `User was removed from the book club successfully!`,
      });
    }
  });
};
