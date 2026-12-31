import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  base: "/watan/",
  plugins: import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
        find: "next/image",
        replacement: path.resolve(__dirname, "./next-image.tsx"),
      },
      {
        find: /^@\/components\/ui\/.*$/,
        replacement: path.resolve(__dirname, "./ui-fallback.tsx"),
      },
      {
        find: /^@\/lib\/utils$/,
        replacement: path.resolve(__dirname, "./ui-fallback.tsx"),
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
