import './globals.css';

export const metadata = {
  title: 'Markita — Local Marketplace',
  description: 'Buy, sell, chat and join community groups around nearby products and vendors.',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🛍️</text></svg>"
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
