const fs = require("fs");
const path = require("path");

const modelsDir = path.join(__dirname, "models");

console.log("Checking model files...");

if (!fs.existsSync(modelsDir)) {
  console.error("Models directory does not exist!");
  process.exit(1);
}

const requiredFiles = [
  "tiny_face_detector_model-weights_manifest.json",
  "tiny_face_detector_model-shard1.bin",
  "face_expression_model-weights_manifest.json",
  "face_expression_model-shard1.bin",
];

let allFilesExist = true;

requiredFiles.forEach((file) => {
  const filePath = path.join(modelsDir, file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`✅ ${file} exists (${stats.size} bytes)`);
  } else {
    console.error(`❌ ${file} does not exist!`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log("All model files are present and ready to use.");
} else {
  console.error(
    'Some model files are missing. Try running "npm run clean-start" to redownload them.'
  );
  process.exit(1);
}
