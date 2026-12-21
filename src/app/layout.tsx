import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const PREFS_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("lernvo-theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)d.classList.add("dark");if(localStorage.getItem("lernvo-calm")==="1")d.classList.add("calm")}catch(e){}})()`;

export const metadata: Metadata = {
  title: "Lernvo AI — Learn All Development with AI",
  description:
    "Learn programming, full-stack development, cloud and AI by building real projects, with a personal AI tutor. For students, professionals and beginners.",
  metadataBase: new URL("https://lernvoai.com"),
  applicationName: "Lernvo AI",
  appleWebApp: {
    capable: true,
    title: "Lernvo AI",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Lernvo AI — Learn. Build. Launch. With AI.",
    description: "Project-based learning for programming, development, cloud and AI.",
    images: ["/logo.png"],
    siteName: "Lernvo AI",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#07060f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
