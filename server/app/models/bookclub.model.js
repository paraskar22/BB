const sql = require("./db.js");

// BookClub constructor
const BookClub = function (club) {
  this.club_name = club.club_name;
  this.created_by = club.created_by;
};

// Create a new book club
BookClub.create = (newClub, result) => {
  sql.query("INSERT INTO BookClub SET ?", newClub, (err, res) => {
    if (err) {
      console.log("Error creating book club: ", err);
      result(err, null);
      return;
    }

    result(null, { club_id: res.insertId, ...newClub });
  });
};

// Get all book clubs
BookClub.getAll = (result) => {
  sql.query("SELECT * FROM BookClub", (err, res) => {
    if (err) {
      console.log("Error fetching book clubs: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a specific book club by ID
BookClub.findById = (id, result) => {
  sql.query("SELECT * FROM BookClub WHERE club_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error fetching book club: ", err);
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

// Update a book club
BookClub.updateById = (id, club, result) => {
  const { club_name, created_by } = club;

  sql.query(
    "UPDATE BookClub SET club_name = ?, created_by = ? WHERE club_id = ?",
    [club_name, created_by, id],
    (err, res) => {
      if (err) {
        console.log("Error updating book club: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { club_id: id, ...club });
    }
  );
};

// Delete a book club
BookClub.remove = (id, result) => {
  sql.query("DELETE FROM BookClub WHERE club_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error deleting book club: ", err);
      result(null, err);
      return;
    }

    if (res.affectedRows == 0) {
      result({ kind: "not_found" }, null);
      return;
    }

    result(null, { message: "Book club deleted successfully" });
  });
};

module.exports = BookClub;
