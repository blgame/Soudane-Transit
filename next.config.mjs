/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV !== "production";

// Liste des seules sources que le navigateur a le droit de charger.
// Tout le reste (scripts injectés, iframes inconnues, etc.) est bloqué.
const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-inline' : nécessaire aux petits scripts intégrés de Next.js et au thème sombre.
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self' data:",
  `connect-src 'self' https://challenges.cloudflare.com${isDev ? " ws: wss:" : ""}`,
  // Anti-robot Cloudflare et carte Google Maps du pied de page.
  "frame-src https://challenges.cloudflare.com https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"])
].join("; ");

const nextConfig = {
  // Ne pas annoncer publiquement la technologie utilisée par le serveur.
  poweredByHeader: false,

  images: {
    // Qualités d'image autorisées (obligatoire depuis Next.js 16) : 85 pour les grandes photos de fond.
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      }
    ]
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          // Oblige les navigateurs à toujours utiliser HTTPS (2 ans), sous-domaines compris.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          // Empêche les navigateurs de deviner le type de contenu (MIME sniffing)
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Empêche le site d'être intégré dans une iframe étrangère (clickjacking)
          { key: "X-Frame-Options", value: "DENY" },
          // Ancien filtre XSS des navigateurs : désactivé, il est obsolète et peut créer des failles.
          { key: "X-XSS-Protection", value: "0" },
          // Limite les infos envoyées dans le header Referer
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Isole la fenêtre du site des fenêtres ouvertes par d'autres sites.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Désactive les APIs sensibles non utilisées
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
          }
        ]
      }
    ];
  }
};

export default nextConfig;
