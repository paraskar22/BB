const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

var corsOptions = {
  origin: "*",
};

app.use(cors(corsOptions));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the server." });
});

require("./app/routes/user.routes.js")(app);
require("./app/routes/author.routes.js")(app);
require("./app/routes/book.routes.js")(app);
require("./app/routes/bookclub.routes.js")(app);
require("./app/routes/membership.routes.js")(app);
require("./app/routes/purchase.routes.js")(app);
require("./app/routes/progress.routes.js")(app);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
