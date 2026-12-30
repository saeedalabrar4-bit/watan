import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  base: "/watan/",
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: "next/image",
        replacement: path.resolve(__dirname, "./next-image.tsx"),
      },
      {
        find: /^@\/lib\/citizenship\/(.*)$/,
        replacement: path.resolve(__dirname, "./$1"),
      },
      {
        find: /^@\/components\/citizenship\/(.*)$/,
        replacement: path.resolve(__dirname, "./$1"),
      },
      {
        find: /^@\/(.*)$/,
        replacement: path.resolve(__dirname, "./$1"),
      },
    ],
  },
});
