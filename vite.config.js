export default {
  base: "./",
  build: { target: "es2020" },
  server: { fs: { deny: ["**/.local/**", "**/.git/**", "**/.env*"] } },
};
