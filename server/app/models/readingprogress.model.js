const sql = require("./db.js");

// ReadingProgress constructor
const ReadingProgress = function (progress) {
  this.user_id = progress.user_id;
  this.book_id = progress.book_id;
  this.page_number = progress.page_number;
  this.status = progress.status;
};

// Create a new reading progress record
ReadingProgress.create = (newProgress, result) => {
  sql.query("INSERT INTO ReadingProgress SET ?", newProgress, (err, res) => {
    if (err) {
      console.log("Error creating reading progress: ", err);
      result(err, null);
      return;
    }

    result(null, { progress_id: res.insertId, ...newProgress });
  });
};

// Get all reading progress records
ReadingProgress.getAll = (result) => {
  sql.query("SELECT * FROM ReadingProgress", (err, res) => {
    if (err) {
      console.log("Error fetching reading progress: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a specific reading progress record by ID
ReadingProgress.findById = (id, result) => {
  sql.query(
    "SELECT * FROM ReadingProgress WHERE progress_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error fetching reading progress: ", err);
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

// Update reading progress
ReadingProgress.updateById = (id, progress, result) => {
  const { page_number, status } = progress;

  sql.query(
    "UPDATE ReadingProgress SET page_number = ?, status = ? WHERE progress_id = ?",
    [page_number, status, id],
    (err, res) => {
      if (err) {
        console.log("Error updating reading progress: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { progress_id: id, ...progress });
    }
  );
};

// Delete reading progress by ID
ReadingProgress.remove = (id, result) => {
  sql.query(
    "DELETE FROM ReadingProgress WHERE progress_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error deleting reading progress: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { message: "Reading progress deleted successfully" });
    }
  );
};

module.exports = ReadingProgress;
