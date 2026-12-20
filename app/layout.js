import "./globals.css";
export const metadata = { title: "CloudWise", description: "Cloud service and cost advisor" };
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
