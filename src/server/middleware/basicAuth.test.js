const { basicAuth } = require("./basicAuth");

const authHeader = (username, password) =>
  `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;

const mockRes = () => {
  const res = {};
  res.status = jest.fn(() => res);
  res.set = jest.fn(() => res);
  res.type = jest.fn(() => res);
  res.send = jest.fn(() => res);
  return res;
};

const run = (env, authorization) => {
  const req = { headers: authorization ? { authorization } : {} };
  const res = mockRes();
  const next = jest.fn();
  basicAuth(env)(req, res, next);
  return { res, next };
};

const onboardingEnv = {
  AZURE_ENVIRONMENT: "onboarding",
  BASIC_AUTH_USERNAME: "user",
  BASIC_AUTH_PASSWORD: "p:ss"
};

describe("basicAuth middleware", () => {
  it("does nothing outside the onboarding environment", () => {
    const { res, next } = run({ ENVIRONMENT: "production" });
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("challenges the browser when no credentials are supplied", () => {
    const { res, next } = run(onboardingEnv);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.set).toHaveBeenCalledWith(
      "WWW-Authenticate",
      expect.stringMatching(/^Basic realm=/)
    );
  });

  it("rejects incorrect credentials", () => {
    const { res, next } = run(onboardingEnv, authHeader("user", "wrong"));
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("allows correct credentials, including passwords containing a colon", () => {
    const { res, next } = run(
      { ...onboardingEnv, AZURE_ENVIRONMENT: " Onboarding " },
      authHeader("user", "p:ss")
    );
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("denies all access in onboarding when credentials are not configured", () => {
    const { res, next } = run({ AZURE_ENVIRONMENT: "onboarding" }, authHeader("", ""));
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
