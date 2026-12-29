import type { NextConfig } from "next";

// GitHub Pages-এ সাইট থাকে /<repo> ঠিকানায়, তাই ডিপ্লয়ের সময় BASE_PATH দেওয়া হয়
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.BASE_PATH || "",
  images: { unoptimized: true },
};

export default config;
