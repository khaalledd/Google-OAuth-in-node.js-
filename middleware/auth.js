export function ensureAuth(req, res, next) {
    if (req.isAuthenticated()) {
      return next();
    }
    res.redirect('/');
  }
  
  export function ensureGuest(req, res, next) {
    if (req.isAuthenticated?.()) {
    res.redirect('/dashboard');
    }
    return next();
  }
  