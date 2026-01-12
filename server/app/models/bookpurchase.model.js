const sql = require("./db.js");

// BookPurchase constructor
const BookPurchase = function (purchase) {
  this.user_id = purchase.user_id;
  this.book_id = purchase.book_id;
};

// Create a new book purchase
BookPurchase.create = (newPurchase, result) => {
  sql.query("INSERT INTO BookPurchase SET ?", newPurchase, (err, res) => {
    if (err) {
      console.log("Error creating purchase: ", err);
      result(err, null);
      return;
    }

    result(null, { purchase_id: res.insertId, ...newPurchase });
  });
};

// Get all book purchases
BookPurchase.getAll = (result) => {
  sql.query("SELECT * FROM BookPurchase", (err, res) => {
    if (err) {
      console.log("Error fetching purchases: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a specific book purchase by ID
BookPurchase.findById = (id, result) => {
  sql.query(
    "SELECT * FROM BookPurchase WHERE purchase_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error fetching purchase: ", err);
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

module.exports = BookPurchase;
