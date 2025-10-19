import { convertToAutocue } from "./parser/convertToAutocue.js";

async function main() {
  const inputFile = "./examples/Beispiel.md";
  const outputDir = "./output";      
  const unitName = "Unit02";          

  await convertToAutocue(inputFile, outputDir, unitName);
}

main();