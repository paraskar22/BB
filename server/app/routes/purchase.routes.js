module.exports = (app) => {
  const purchases = require("../controllers/purchase.controller.js");

  var router = require("express").Router();

  // GET /api/purchase/ → Get all purchases
  router.get("/", purchases.getAllPurchases);

  // GET /api/purchase/:id → Get a specific purchase
  router.get("/:id", purchases.getPurchaseById);

  // POST /api/purchase/ → Make a book purchase
  router.post("/", purchases.createPurchase);

  // Mount all routes under /api/purchase
  app.use("/api/purchase", router);
};
