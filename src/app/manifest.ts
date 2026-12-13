import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SabriLê Café & Bistrô",
    short_name: "SabriLê",
    description: "Peça cafés, brunch e pratos do bistrô pelo celular.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#140c0a",
    theme_color: "#EA1D2C",
    lang: "pt-BR",
    categories: ["food", "lifestyle"],
    icons: [
      {
        src: "/branding/sabrile-xicara.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/branding/sabrile-xicara.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
