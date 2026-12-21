import "./globals.css";

export const metadata = {
  title: "Sprinkle & Crumb | 100% Eggless Treats",
  description: "Brownies, dot cake, cupcakes, cake pops, dessert cups and cakes. Chat with the baker or text to order.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
