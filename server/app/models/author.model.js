const sql = require("./db.js");

// Author constructor
const Author = function (author) {
  this.name = author.name;
};

// Create a new author
Author.create = (newAuthor, result) => {
  sql.query("INSERT INTO Author SET ?", newAuthor, (err, res) => {
    if (err) {
      console.log("Error creating author: ", err);
      result(err, null);
      return;
    }

    result(null, { author_id: res.insertId, ...newAuthor });
  });
};

// Get all authors
Author.getAll = (result) => {
  sql.query("SELECT * FROM Author", (err, res) => {
    if (err) {
      console.log("Error fetching authors: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a single author by ID
Author.findById = (id, result) => {
  sql.query("SELECT * FROM Author WHERE author_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error fetching author: ", err);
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

// Update author by ID
Author.updateById = (id, author, result) => {
  sql.query(
    "UPDATE Author SET name = ? WHERE author_id = ?",
    [author.name, id],
    (err, res) => {
      if (err) {
        console.log("Error updating author: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { author_id: id, ...author });
    }
  );
};

// Delete an author by ID
Author.remove = (id, result) => {
  sql.query("DELETE FROM Author WHERE author_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error deleting author: ", err);
      result(null, err);
      return;
    }

    if (res.affectedRows == 0) {
      result({ kind: "not_found" }, null);
      return;
    }

    result(null, { message: "Author deleted successfully" });
  });
};

module.exports = Author;
