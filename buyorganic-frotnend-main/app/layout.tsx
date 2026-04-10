import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { NavbarComponent } from "@/components/navbar";
import { MenuItem, SecondaryNavbarComponent } from "@/components/secondary-navbar";
import { FooterComponent } from "@/components/footer";
import { CartPanel } from "@/components/cart-panel";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'
  
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Buy Organic Food Online",
  description: "Organic Food Store is your one-stop shop for fresh, organic produce, groceries, and more. Shop online or visit our store today!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* add meta tags to appear good on discord and platforms like twitter */}
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content="Buy Organic Food Online" />
        <meta property="og:description" content="Organic Food Store is your one-stop shop for fresh, organic produce, groceries, and more. Shop online or visit our store today!" />
        <meta property="og:image" content="https://images.unsplash.com/photo-1562887063-7c4c50e6b1e3" />
        <meta property="og:url" content="https://organicstore.com" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@organicstore" />
        <meta name="theme-color" content="#34D399" />
        <meta name="twitter:title" content="Buy Organic Food Online" />
        <meta name="twitter:description" content="Organic Food Store is your one-stop shop for fresh, organic produce, groceries, and more. Shop online or visit our store today!" />
        <meta name="twitter:image" content="https://images.unsplash.com/photo-1562887063-7c4c50e6b1e3" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NavbarComponent storeName="OrganicFood" />
        <SecondaryNavbarComponent menuItems={
          [
            { name: "Browse In-Store", href: "/browse-in-store" },
            { name: "Weekly Sales", href: "/weekly-sales" },
            { name: "Grocery Pickup & Delivery", href: "/pickup-delivery" },
            { name: "Catering", href: "/catering" },
            { name: "Shipped to You", href: "/shipped-to-you" },
            { name: "Recipes", href: "/recipes" },
          ] as MenuItem[]
        } />
        {children}
        <FooterComponent />
        <CartPanel />
        <ToastContainer />
      </body>
    </html>
  );
}
