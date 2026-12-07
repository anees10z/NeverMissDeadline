import bcrypt from "bcrypt";
import { validationResult } from "express-validator";
import User from "../models/User.js";

export function showRegister(req, res) {
  res.render("auth/register", {
    title: "Create Account",
    errors: [],
    values: {}
  });
}

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/register", {
        title: "Create Account",
        errors: errors.array(),
        values: req.body
      });
    }

    const { name, password } = req.body;
    const email = req.body.email.toLowerCase().trim();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).render("auth/register", {
        title: "Create Account",
        errors: [{ msg: "An account with this email already exists." }],
        values: req.body
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // Regenerate session after successful registration.
    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        id: String(user._id),
        name: user.name,
        email: user.email
      };

      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.redirect("/dashboard");
      });
    });

  } catch (error) {
    next(error);
  }
}

export function showLogin(req, res) {
  res.render("auth/login", {
    title: "Login",
    errors: [],
    values: {}
  });
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(422).render("auth/login", {
        title: "Login",
        errors: errors.array(),
        values: req.body
      });
    }

    const email = req.body.email.toLowerCase().trim();

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
      return res.status(401).render("auth/login", {
        title: "Login",
        errors: [{ msg: "Invalid email or password." }],
        values: req.body
      });
    }

    // Prevent session fixation by regenerating session on login.
    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        id: String(user._id),
        name: user.name,
        email: user.email
      };

      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.redirect("/dashboard");
      });
    });

  } catch (error) {
    next(error);
  }
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("nmd.sid");
    res.redirect("/");
  });
}
