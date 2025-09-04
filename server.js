const express = require("express");
const path = require("path");
const fs = require("fs");
const https = require("https");
const http = require("http");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from root directory
app.use(express.static(path.join(__dirname)));

// Create models directory if it doesn't exist
const modelsDir = path.join(__dirname, "models");
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
  console.log("Created models directory");

  // Download model files
  downloadModelFiles();
}

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log(
    `Open this URL in your browser to start the emotion detection app`
  );
});

// Function to download model files
function downloadModelFiles() {
  const modelFiles = [
    {
      url: "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json",
      path: path.join(
        modelsDir,
        "tiny_face_detector_model-weights_manifest.json"
      ),
    },
    {
      url: "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1",
      path: path.join(modelsDir, "tiny_face_detector_model-shard1"),
    },
    {
      url: "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_expression_model-weights_manifest.json",
      path: path.join(modelsDir, "face_expression_model-weights_manifest.json"),
    },
    {
      url: "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_expression_model-shard1",
      path: path.join(modelsDir, "face_expression_model-shard1"),
    },
  ];

  console.log("Downloading model files...");

  // Create a promise for each file download
  const downloadPromises = modelFiles.map((file) => {
    return new Promise((resolve, reject) => {
      console.log(`Starting download: ${file.url}`);
      const fileStream = fs.createWriteStream(file.path);
      const protocol = file.url.startsWith("https") ? https : http;

      const req = protocol.get(file.url, (response) => {
        // Check if the response was successful (status code 200-299)
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(
            new Error(
              `Failed to download ${file.url}: Status code ${response.statusCode}`
            )
          );
          return;
        }

        response.pipe(fileStream);

        fileStream.on("finish", () => {
          fileStream.close();
          console.log(`Downloaded: ${file.path}`);
          resolve();
        });
      });

      req.on("error", (err) => {
        fs.unlink(file.path, () => {}); // Delete the file on error
        console.error(`Error downloading ${file.url}:`, err.message);
        reject(err);
      });

      fileStream.on("error", (err) => {
        fs.unlink(file.path, () => {}); // Delete the file on error
        console.error(`Error writing to ${file.path}:`, err.message);
        reject(err);
      });
    });
  });

  // Wait for all downloads to complete
  Promise.all(downloadPromises)
    .then(() => {
      console.log("All model files downloaded successfully!");
    })
    .catch((err) => {
      console.error("Error downloading model files:", err.message);
    });
}
