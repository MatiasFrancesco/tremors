import { defineConfig, enforceTdd } from "@nizos/probity";

export default defineConfig({
  rules: [
    {
      files: ["tremors-be/src/**", "tremors-be/tests/**"],
      rules: [enforceTdd()],
    },
  ],
});
