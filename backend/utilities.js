const jwt = require("jsonwebtoken");

function authenticationToken(req, res, next) {
  const authHeader = req.get("authorization");
  const match = authHeader && authHeader.match(/^Bearer\s+([^\s]+)$/i);
  const token = match && match[1];

  if (!token) {
    return res.sendStatus(401);
  }

  if (!process.env.ACCESS_TOKEN_SECRET) {
    return res.status(500).json({ error: "Authentication is not configured" });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) {
      return res.sendStatus(401);
    }

    req.user = user;
    next();
  });
}

module.exports = { authenticationToken };
