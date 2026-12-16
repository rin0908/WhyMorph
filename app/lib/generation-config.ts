// Read runtime bindings on the server, including when a Worker starts after build.
export function generationConfig() {
  const imageModel =
    process.env.OPENAI_IMAGE_MODEL?.trim() || "gpt-image-2.6-flare";
  return {
    apiKey: process.env.OPENAI_API_KEY?.trim(),
    scenarioModel: process.env.OPENAI_SCENARIO_MODEL?.trim() || "gpt-6.3-astra",
    imageModel: imageModel.toLowerCase() === "off" ? null : imageModel,
  };
}
