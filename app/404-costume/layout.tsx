import type React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Boo's Costume Lab | 404 — Isna Nur Amalia",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Costume404Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
