const crypto = require("crypto");

const REALM = "Register a food business - Onboarding";

// Hash both values so timingSafeEqual receives equal-length buffers and length isn't leaked
const safeEqual = (a, b) => {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

const parseCredentials = (header) => {
  if (typeof header !== "string") return null;
  const [scheme, encoded] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "basic" || !encoded) return null;

  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separatorIndex = decoded.indexOf(":");
  if (separatorIndex === -1) return null;

  return {
    username: decoded.slice(0, separatorIndex),
    password: decoded.slice(separatorIndex + 1)
  };
};

const isBasicAuthRequired = (env = process.env) =>
  (env.AZURE_ENVIRONMENT || "").trim().toLowerCase() === "onboarding";

const basicAuth = (env = process.env) => {
  if (!isBasicAuthRequired(env)) {
    return (req, res, next) => next();
  }

  const expectedUsername = env.BASIC_AUTH_USERNAME;
  const expectedPassword = env.BASIC_AUTH_PASSWORD;
  const configured = Boolean(expectedUsername && expectedPassword);

  return (req, res, next) => {
    const credentials = parseCredentials(req.headers.authorization);

    if (configured && credentials) {
      // Evaluate both comparisons to avoid short-circuit timing differences
      const usernameMatches = safeEqual(credentials.username, expectedUsername);
      const passwordMatches = safeEqual(credentials.password, expectedPassword);
      if (usernameMatches && passwordMatches) {
        return next();
      }
    }

    res
      .status(401)
      .set("WWW-Authenticate", `Basic realm="${REALM}", charset="UTF-8"`)
      .set("Cache-Control", "no-store")
      .type("text/plain")
      .send("Authentication required");
  };
};

module.exports = { basicAuth, isBasicAuthRequired };
