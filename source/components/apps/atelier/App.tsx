"use client";

import type { AppProps } from "../../play/PlayShell";
import Web from "./Web";
import Mobile from "./Mobile";
import "./atelier.css";

export default function App({ view, variant }: AppProps) {
  return view === "web" ? <Web /> : <Mobile variant={variant} />;
}
