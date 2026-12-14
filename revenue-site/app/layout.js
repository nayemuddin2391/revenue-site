import "./globals.css";

export const metadata = {
  title: "My Site",
  description: "Biography + a revenue-by-month chart tool.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
