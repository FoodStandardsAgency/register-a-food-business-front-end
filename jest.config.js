module.exports = {
  moduleFileExtensions: ["njk", "ts", "tsx", "js", "jsx", "json", "node"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  reporters: [
    "default",
    ["jest-junit", { outputName: `./reports/TEST-${process.env.TEST_TYPE}.xml` }]
  ],
  coverageReporters: ["cobertura", "lcov", "json", "text"],
  testPathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/node_modules/"],
  testMatch: ["**/?(*.)+(spec|test).[tj]s?(x)", "**/?(*.)+(spec|test).njk"],
  moduleNameMapper: {
    "\\.(css)$": "<rootDir>/src/__mocks__/styleMock.js",
    "schema.js": "<rootDir>/src/__mocks__/schemaMock.js",
    winston: "<rootDir>/src/__mocks__/winston.js"
  },
  collectCoverageFrom: [
    "src/**/*.js",
    "pages/**/*.js",
    "!**/node_modules/**",
    "!**/jest.config.js",
    "!**/jest.setup.js",
    "!**/next.config.js",
    "!**/coverage/**/*.js",
    "!**/pages/_document.js",
    "!**/services/schema.js",
    "!**/.next/**/*.js",
    "!src/server/index.js",
    "!src/server/config.js",
    "!src/components/index.js",
    "!src/components/NormalizeCSS.js",
    "!src/components/AccessibleAutocompleteCSS.js",
    "!src/components/update-business-types.js",
    "!src/**/*.double.js",
    "!tests/**/*.js",
    "!**/bundle.js",
    "!src/services/winston.js",
    "!**/accessible-autocomplete.min.js",
    "src/server/routes/*.route.js"
  ],
  testEnvironmentOptions: {
    url: "http://localhost/"
  },
  globals: {
    nunjucks: {
      config: {
        throwOnUndefined: true,
        trimBlocks: true
      }
    }
  },
  // parse5 8 (used by cheerio in the page tests) ships only as ES modules, so Jest has to convert it.
  transform: {
    "^.+\\.njk$": "jest-nunjucks",
    "/node_modules/(parse5|entities)/.+\\.js$": [
      "babel-jest",
      {
        plugins: [
          "@babel/plugin-transform-export-namespace-from",
          "@babel/plugin-transform-modules-commonjs"
        ]
      }
    ]
  },
  transformIgnorePatterns: ["/node_modules/(?!(parse5|entities)/)"]
};
