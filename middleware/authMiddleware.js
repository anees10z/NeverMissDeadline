export function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.flash = {
      type: "info",
      message: "Please login to continue."
    };
    return res.redirect("/auth/login");
  }

  next();
}

export function redirectIfAuthenticated(req, res, next) {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }

  next();
}
