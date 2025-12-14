const express = require("express");
const path = require("path");
const hbs = require("hbs");
const exphbs = require("express-handlebars");

const app = express();
console.log(process.env.DATABASE_USER);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


// View engine setup
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

// Register partials and layouts
hbs.registerPartials(path.join(__dirname, "views/partials"));


app.engine(
  "hbs",
  exphbs.engine({
    extname: "hbs",
    defaultLayout: "main", // tells Express to use main.hbs
    layoutsDir: path.join(__dirname, "views/layouts"),
    partialsDir: path.join(__dirname, "views/partials"),
  })
);

app.use("/",require("./routes/main"));


// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
