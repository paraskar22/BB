module.exports = (app) => {
  const users = require("../controllers/user.controller.js");

  var router = require("express").Router();

  // User registration route
  router.post("/register", users.register);

  // User login route
  router.post("/login", users.login);

  // Get user profile by user_id
  router.get("/:id", users.getUserProfile);

  // Update user profile by user_id
  router.put("/:id", users.updateUserProfile);

  // Update user password by user_id
  router.put("/:id/password", users.updateUserPassword);

  // Delete user by user_id
  router.delete("/:id", users.deleteUser);

  // Mount all routes under /api/users
  app.use("/api/user", router);
};
