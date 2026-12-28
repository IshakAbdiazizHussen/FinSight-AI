import "./globals.css";
import "./journey.css";
import "./dashboard/dashboard.css";
import Network from "./network";

export const metadata = { title: "FinSight AI" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Network />
        {children}
      </body>
    </html>
  );
}
