module.exports = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir: "src",
  testRegex: ".*\\.spec\\.ts$",
  transform: {
    "^.+\\.(t|j)s$": "ts-jest",
  },
  collectCoverageFrom: ["**/*.(t|j)s"],
  coverageDirectory: "../coverage",
  testEnvironment: "node",
  // Ajout pour régler le problème de nanoid / ESM
  transformIgnorePatterns: ["node_modules/(?!nanoid/)"],
  moduleNameMapper: {
    "^src/(.*)$": "<rootDir>/$1", // Transforme src/ en dossier racine
  },
};