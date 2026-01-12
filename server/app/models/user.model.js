const sql = require("./db.js");
const bcrypt = require("bcryptjs");

const User = function (user) {
  this.username = user.username;
  this.email = user.email;
  this.password = user.password;
};

// Create a new user
User.create = (newUser, result) => {
  newUser.password = bcrypt.hashSync(newUser.password, 10);

  sql.query("INSERT INTO User SET ?", newUser, (err, res) => {
    if (err) {
      console.log("Error creating user: ", err);
      result(err, null);
      return;
    }

    result(null, { user_id: res.insertId, ...newUser });
  });
};

// Find user by ID
User.findById = (id, result) => {
  sql.query("SELECT * FROM User WHERE user_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error fetching user: ", err);
      result(err, null);
      return;
    }

    if (res.length) {
      result(null, res[0]);
    } else {
      result({ kind: "not_found" }, null);
    }
  });
};

// Find user by email
User.findByEmail = (email, result) => {
  sql.query("SELECT * FROM User WHERE email = ?", email, (err, res) => {
    if (err) {
      console.log("Error fetching user by email: ", err);
      result(err, null);
      return;
    }

    if (res.length) {
      result(null, res[0]);
    } else {
      result({ kind: "not_found" }, null);
    }
  });
};

// Find user by username
User.findByUsername = (username, result) => {
  sql.query("SELECT * FROM User WHERE username = ?", username, (err, res) => {
    if (err) {
      console.log("Error fetching user by username: ", err);
      result(err, null);
      return;
    }

    if (res.length) {
      result(null, res[0]);
    } else {
      result({ kind: "not_found" }, null);
    }
  });
};

// Update user profile
User.updateProfileById = (id, user, result) => {
  const { username, email } = user;

  sql.query(
    "UPDATE User SET username = ?, email = ? WHERE user_id = ?",
    [username, email, id],
    (err, res) => {
      if (err) {
        console.log("Error updating user profile: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { user_id: id, username, email });
    }
  );
};

// Update user password
User.updatePasswordById = (id, password, result) => {
  const hashedPassword = bcrypt.hashSync(password, 10);

  sql.query(
    "UPDATE User SET password = ? WHERE user_id = ?",
    [hashedPassword, id],
    (err, res) => {
      if (err) {
        console.log("Error updating password: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { user_id: id, password: hashedPassword });
    }
  );
};

// Delete user
User.remove = (id, result) => {
  sql.query("DELETE FROM User WHERE user_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error deleting user: ", err);
      result(null, err);
      return;
    }

    if (res.affectedRows == 0) {
      result({ kind: "not_found" }, null);
      return;
    }

    result(null, { message: "User deleted successfully" });
  });
};

module.exports = User;
