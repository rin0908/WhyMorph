import { createRoot } from "react-dom/client";
import "../app/globals.css";
import { VolcanoLab } from "../app/VolcanoLab";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <VolcanoLab generationEnabled={false} imagesEnabled={false} />,
  );
}
