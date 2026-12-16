import { VolcanoLab } from "./VolcanoLab";
import { generationConfig } from "./lib/generation-config";

export const dynamic = "force-dynamic";

export default function Home() {
  const { apiKey, imageModel } = generationConfig();
  // Only feature availability crosses the server/client boundary.
  return (
    <VolcanoLab
      generationEnabled={Boolean(apiKey)}
      imagesEnabled={Boolean(apiKey && imageModel)}
    />
  );
}
