import type { Config } from "tailwindcss";

const config: Config = {
  // El HTML importado también puede usar esta utilidad.
  safelist: ["transition"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#2968fe", // azul B9 · 4.65:1 sobre blanco: pasa AA
          deep: "#101828", //    títulos y tinta B9 · 17.9:1 sobre blanco
          soft: "#7aa5ff", //    claro del acento: solo relleno y degradados
          50: "#f0f5ff",
          100: "#dce8ff",
          200: "#b8d2ff",
          700: "#1f56e3", //      hover del botón · más oscuro que el base
          900: "#0c2e8a", //      hover profundo
          logo: "#007fa9", //     azul del vector del logotipo del cliente
        },
        surface: {
          DEFAULT: "#ffffff",
          alt: "#fafafb", //      papel B9: el fondo claro de las secciones
          sunken: "#f2f2f2",
        },
        line: {
          DEFAULT: "#eceef1", //  borde suave B9 (separadores y cabecera)
          strong: "#d5dae1", //   borde fuerte B9 (campos de formulario)
        },
        ink: {
          DEFAULT: "#666666",
          muted: "#7a808a",
          subtle: "#7a808a",
        },
        danger: { DEFAULT: "#b91c1c", bg: "#fef2f2" },
        success: { DEFAULT: "#15803d", bg: "#f0fdf4" },
      },

      fontFamily: {
        // Lato, prescrita por el manual (pliego 3) y ya en uso en el sitio
        // actual. Se carga con next/font, que la sirve autoalojada.
        sans: [
          "var(--font-lato)",
          "Helvetica",
          "Arial",
          "Lucida",
          "sans-serif",
        ],
      },

      borderRadius: {
        sm: "0.5rem", //  8 px
        md: "0.75rem", // 12 px: campos y acciones B9
        lg: "1rem", //    16 px
        xl: "1.25rem", // 20 px: tarjetas B9
        divi: "1.5rem", // 24 px: tarjetas grandes B9
        pildora: "999px", // píldoras B9
      },

      boxShadow: {
        card: "0 1px 2px rgb(16 24 40 / 0.04), 0 12px 32px -16px rgb(16 24 40 / 0.10)",
        "card-hover":
          "0 2px 4px rgb(16 24 40 / 0.06), 0 20px 48px -20px rgb(16 24 40 / 0.16)",
        header: "0 1px 0 #eceef1, 0 8px 24px -16px rgb(16 24 40 / 0.08)",
        divi: "0 12px 18px -6px rgb(0 0 0 / 0.06)",
        // La sombra de la píldora B9: azul del propio acento.
        boton: "0 12px 28px rgb(41 104 254 / 0.30)",
        "card-brand":
          "0 4px 8px rgb(41 104 254 / 0.08), 0 24px 48px -20px rgb(41 104 254 / 0.25)",
      },

      /**
       * Animaciones.
       *
       * Todas nacen de la misma regla: acompañar, no llamar la atención. La
       * entrada es corta y de 12px, no un desplazamiento largo. Y todas quedan
       * anuladas por la regla de `prefers-reduced-motion` que ya está en
       * globals.css, así que quien pida menos movimiento no verá ninguna.
       */
      keyframes: {
        aparecer: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // El agua que recorre la línea del proceso, para la página de
        // tecnología: una veta clara que baja por la tubería.
        fluir: {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "15%": { opacity: "1" },
          "85%": { opacity: "1" },
          "100%": { transform: "translateY(100%)", opacity: "0" },
        },
        latir: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.06)" },
        },
      },

      animation: {
        aparecer: "aparecer 0.5s ease-out both",
        fluir: "fluir 2.8s ease-in-out infinite",
        latir: "latir 3.5s ease-in-out infinite",
      },

      maxWidth: {
        prose: "68ch",
      },
    },
  },

  plugins: [],
};

export default config;
