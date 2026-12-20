"use client";
import "./globals.css";
import ErrorPage from "./error";
export default function Global({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <ErrorPage reset={reset} />
      </body>
    </html>
  );
}
