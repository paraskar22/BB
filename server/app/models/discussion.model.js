const sql = require("./db.js");

// Discussion constructor
const Discussion = function (discussion) {
  this.club_id = discussion.club_id;
  this.user_id = discussion.user_id;
  this.content = discussion.content;
};

// Create a new discussion
Discussion.create = (newDiscussion, result) => {
  sql.query("INSERT INTO Discussion SET ?", newDiscussion, (err, res) => {
    if (err) {
      console.log("Error creating discussion: ", err);
      result(err, null);
      return;
    }

    result(null, { discussion_id: res.insertId, ...newDiscussion });
  });
};

// Get all discussions
Discussion.getAll = (result) => {
  sql.query("SELECT * FROM Discussion", (err, res) => {
    if (err) {
      console.log("Error fetching discussions: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a specific discussion by ID
Discussion.findById = (id, result) => {
  sql.query(
    "SELECT * FROM Discussion WHERE discussion_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error fetching discussion: ", err);
        result(err, null);
        return;
      }

      if (res.length) {
        result(null, res[0]);
      } else {
        result({ kind: "not_found" }, null);
      }
    }
  );
};

// Update a discussion by ID
Discussion.updateById = (id, discussion, result) => {
  const { club_id, user_id, content } = discussion;

  sql.query(
    "UPDATE Discussion SET club_id = ?, user_id = ?, content = ? WHERE discussion_id = ?",
    [club_id, user_id, content, id],
    (err, res) => {
      if (err) {
        console.log("Error updating discussion: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { discussion_id: id, ...discussion });
    }
  );
};

// Delete a discussion by ID
Discussion.remove = (id, result) => {
  sql.query(
    "DELETE FROM Discussion WHERE discussion_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error deleting discussion: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { message: "Discussion deleted successfully" });
    }
  );
};

module.exports = Discussion;
