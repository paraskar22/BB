module.exports = (app) => {
  const memberships = require("../controllers/membership.controller.js");

  var router = require("express").Router();

  // GET /api/membership/ → Get all memberships
  router.get("/", memberships.getAllMemberships);

  // GET /api/membership/:id → Get a specific membership
  router.get("/:id", memberships.getMembershipById);

  // POST /api/membership/ → Add user to a book club
  router.post("/", memberships.addMembership);

  // DELETE /api/membership/:id → Remove user from a book club
  router.delete("/:id", memberships.removeMembership);

  // Mount all routes under /api/membership
  app.use("/api/membership", router);
};
