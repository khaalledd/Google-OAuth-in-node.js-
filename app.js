import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import morgan from "morgan";
import { engine } from "express-handlebars";
import methodOverride from "method-override"; 
import path from "path";
import passport from "passport";
import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";

import indexRouter from "./routes/index.js";
import authRouter from "./routes/auth.js";
import storyRouter from "./routes/stories.js";
import {
  formatDate,
  truncate,
  stripTags,
  editIcon,
  select,
} from "./helpers/hbs.js";

// Load env variables
dotenv.config({ path: "./config/config.env" });

console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
import "./config/passport.js";
const PORT = process.env.PORT || 3000;

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Method override
app.use(
  methodOverride(function (req, res) {
    if (req.body && typeof req.body === "object" && "_method" in req.body) {
      const method = req.body._method;
      delete req.body._method;
      return method;
    }
  })
);

// Handlebars
app.engine(
  ".hbs",
  engine({
    helpers: {
      formatDate,
      truncate,
      stripTags,
      editIcon,
      select,
    },
    extname: ".hbs",
    defaultLayout: "main",
  })
);
app.set("view engine", ".hbs");

// Static folder
app.use(express.static(path.join(path.resolve(), "public")));

// Logger
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Session middleware
app.use(
  session({
    secret: "keyboard cat",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  })
);
// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Set global variable
app.use(function (req, res, next) {
  res.locals.user = req.user || null;
  next();
});

// Routes
app.use("/", indexRouter);
app.use("/auth", authRouter);
app.use("/stories", storyRouter);

app.listen(PORT, () => {
  console.log(
    `🚀 Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`
  );
});
