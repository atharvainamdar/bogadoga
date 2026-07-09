import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BogaDoga",
    short_name: "BogaDoga",
    description: "Trusted books. Warm agents. Real humans.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F1E8",
    theme_color: "#B45309",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
