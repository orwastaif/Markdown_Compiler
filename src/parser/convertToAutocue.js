import fs from "fs/promises";
import path from "path";
import MarkdownIt from "markdown-it";

export async function convertToAutocue(inputFile, outputDir = "./output", unitName = "Unit01") {
  const md = new MarkdownIt();
  const input = await fs.readFile(inputFile, "utf-8");

  const sceneRegex =
    /<!--\s*scene\s+name="([^"]+)"\s*-->[\s\S]*?(?:<!--\s*slide\s*-->[\s\S]*?)?<!--\s*teleprompter\s*-->\s*([\s\S]*?)(?=(?:<!--\s*(?:scene|quiz)|$))/g;

  const quizRegex = /<!--\s*quiz\s*-->\s*([\s\S]*?)(?=(?:<!--\s*quiz|<!--\s*scene|$))/g;

  const unitFolder = path.join(outputDir, unitName);
  await fs.rm(unitFolder, { recursive: true, force: true });
  await fs.mkdir(unitFolder, { recursive: true });

  let autocueOutput = "";
  let match;

  while ((match = sceneRegex.exec(input)) !== null) {
    const sceneName = match[1].trim();
    let teleprompterText = match[2].trim();

    teleprompterText = teleprompterText
      .replace(/<!--.*?-->/gs, "")
      .replace(/-{3,}/g, "")
      .trim();

    if (teleprompterText.length > 0) {
      autocueOutput += `## ${sceneName}\n\n${teleprompterText}\n\n`;
    }
  }

  const autocueFile = path.join(unitFolder, `${unitName}_autocue.md`);
  await fs.writeFile(autocueFile, autocueOutput.trim(), "utf-8");
  console.log(`Created autocue file: ${autocueFile}`);

  let quizOutput = "";
  let quizMatch;

  while ((quizMatch = quizRegex.exec(input)) !== null) {
    const quizBlock = quizMatch[1].trim();

    const questionMatch = quizBlock.match(/^#+\s*(.+)/);
    if (!questionMatch) continue;
    const question = questionMatch[1].trim();

    const answers = [...quizBlock.matchAll(/-\s*(.*?)\s*<!--\s*(wahr|falsch)\s*-->/g)];

    quizOutput += `::15:: ${question} {\n`;
    for (const [, text, correctness] of answers) {
      const symbol = correctness === "wahr" ? "=" : "~";
      quizOutput += `    ${symbol}${text.trim()}\n`;
    }
    quizOutput += `}\n\n`;
  }

  const quizFile = path.join(unitFolder, `${unitName}_quiz.txt`);
  await fs.writeFile(quizFile, quizOutput.trim(), "utf-8");
  console.log(`Created quiz file: ${quizFile}`);
}
