const User = require("../models/user.model.js");
const bcrypt = require("bcryptjs");

// Register a new user
exports.register = (req, res) => {
  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
  }

  User.findByEmail(req.body.email, (err, existingUser) => {
    if (err) {
      if (err.kind !== "not_found") {
        res.status(500).send({
          message: "Error checking email availability.",
        });
        return;
      }
    }

    if (existingUser) {
      res.status(400).send({
        message: "Email is already in use.",
      });
      return;
    }

    User.findByUsername(req.body.username, (errUsername, existingUsername) => {
      if (errUsername) {
        if (err.kind !== "not_found") {
          res.status(500).send({
            message: "Error checking username availability.",
          });
          return;
        }
      }

      if (existingUsername) {
        res.status(400).send({
          message: "Username is already taken.",
        });
        return;
      }

      const user = new User({
        username: req.body.username,
        email: req.body.email,
        password: req.body.password,
      });

      User.create(user, (createErr, userData) => {
        if (createErr) {
          res.status(500).send({
            message:
              createErr.message ||
              "Some error occurred while registering the user.",
          });
        } else {
          res.send({
            message: "User registered successfully.",
            data: userData,
          });
        }
      });
    });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  User.findByEmail(email, (err, user) => {
    if (err || !user) {
      res.status(404).send({
        message: "The email address is not registered!",
      });
      return;
    }

    if (bcrypt.compareSync(password, user.password)) {
      res.send({
        message: "Login successful!",
        user_id: user.user_id,
        email: user.email,
      });
    } else {
      res.status(401).send({
        message: "Invalid email or password!",
      });
    }
  });
};

// Get user profile
exports.getUserProfile = (req, res) => {
  const id = req.params.id;

  User.findById(id, (err, user) => {
    if (err) {
      res.status(500).send({
        message: "Error retrieving user profile.",
      });
    } else {
      res.send(user);
    }
  });
};

// Update user profile
exports.updateUserProfile = (req, res) => {
  const id = req.params.id;

  if (!req.body) {
    res.status(400).send({
      message: "Content cannot be empty!",
    });
  }

  const updatedUser = {
    username: req.body.username,
    email: req.body.email,
  };

  User.updateProfileById(id, updatedUser, (err, data) => {
    if (err) {
      res.status(500).send({
        message: "Error updating user profile.",
      });
    } else {
      res.send({
        message: "User profile updated successfully.",
        data,
      });
    }
  });
};

// Update user password
exports.updateUserPassword = (req, res) => {
  const id = req.params.id;
  const { password } = req.body;

  if (!password) {
    res.status(400).send({
      message: "Password is required!",
    });
  }

  User.updatePasswordById(id, password, (err, data) => {
    if (err) {
      res.status(500).send({
        message: "Error updating password.",
      });
    } else {
      res.send({
        message: "Password updated successfully.",
        data,
      });
    }
  });
};

// Delete user
exports.deleteUser = (req, res) => {
  const id = req.params.id;

  User.remove(id, (err, data) => {
    if (err) {
      res.status(500).send({
        message: "Could not delete user.",
      });
    } else {
      res.send({
        message: "User deleted successfully.",
        data,
      });
    }
  });
};
