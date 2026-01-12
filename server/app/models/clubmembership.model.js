const sql = require("./db.js");

// ClubMembership constructor
const ClubMembership = function (membership) {
  this.user_id = membership.user_id;
  this.club_id = membership.club_id;
};

// Add user to a book club
ClubMembership.create = (newMembership, result) => {
  sql.query("INSERT INTO ClubMembership SET ?", newMembership, (err, res) => {
    if (err) {
      console.log("Error adding membership: ", err);
      result(err, null);
      return;
    }

    result(null, { membership_id: res.insertId, ...newMembership });
  });
};

// Get all memberships
ClubMembership.getAll = (result) => {
  sql.query("SELECT * FROM ClubMembership", (err, res) => {
    if (err) {
      console.log("Error fetching memberships: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a specific membership by ID
ClubMembership.findById = (id, result) => {
  sql.query(
    "SELECT * FROM ClubMembership WHERE membership_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error fetching membership: ", err);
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

// Remove user from a book club
ClubMembership.remove = (id, result) => {
  sql.query(
    "DELETE FROM ClubMembership WHERE membership_id = ?",
    id,
    (err, res) => {
      if (err) {
        console.log("Error removing membership: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { message: "Membership removed successfully" });
    }
  );
};

module.exports = ClubMembership;
