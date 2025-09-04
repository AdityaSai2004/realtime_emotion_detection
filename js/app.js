// Available emotions
const emotions = [
  "angry",
  "disgusted",
  "fearful",
  "happy",
  "neutral",
  "sad",
  "surprised",
];

// Colors for different emotions (for bounding boxes)
const emotionColors = {
  angry: "#ff4d4d",
  disgusted: "#9966cc",
  fearful: "#ff9933",
  happy: "#66cc66",
  neutral: "#5d9cec",
  sad: "#8c9dad",
  surprised: "#ffcc33",
};

// DOM elements
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const snapshotButton = document.getElementById("snapshotButton");
const faceCountElement = document.getElementById("faceCount");
const dominantEmotionElement = document.getElementById("dominantEmotion");
const detectionFpsElement = document.getElementById("detectionFps");
const loadingElement = document.getElementById("loading");

// Emotion meter elements
const emotionBars = {};
const emotionPercentages = {};
emotions.forEach((emotion) => {
  emotionBars[emotion] = document.getElementById(`${emotion}Bar`);
  emotionPercentages[emotion] = document.getElementById(`${emotion}Percentage`);
});

// Canvas context for drawing
const ctx = canvas.getContext("2d");

// Detection state
let isDetecting = false;
let detectInterval;
let lastDetectionTime = 0;
let frameCount = 0;
let fps = 0;
let fpsUpdateInterval;

// Wait for the DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM fully loaded, initializing app...");
  init();
});

// Initialize face-api.js
async function initFaceAPI() {
  try {
    console.log("Loading face detection and expression models...");

    // First check if the models directory is accessible
    try {
      const response = await fetch(
        "/models/tiny_face_detector_model-weights_manifest.json"
      );
      if (!response.ok) {
        throw new Error(
          `Cannot access model manifest: ${response.status} ${response.statusText}`
        );
      }
      console.log("Model manifest accessible, proceeding with model loading");
    } catch (error) {
      console.error("Error accessing model manifest:", error);
      alert(
        "Cannot access face detection models. Please restart the server with 'npm run clean-start'"
      );
      throw error;
    }

    // Load the required models for face detection and emotion recognition
    console.log("Loading tiny face detector model...");
    await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
    console.log("Tiny face detector model loaded successfully");

    console.log("Loading face expression model...");
    await faceapi.nets.faceExpressionNet.loadFromUri("/models");
    console.log("Face expression model loaded successfully");

    console.log("All models loaded successfully");
    startButton.disabled = false;
    loadingElement.style.display = "none"; // Hide loading spinner
    snapshotButton.disabled = false;
  } catch (error) {
    console.error("Error loading models:", error);
    alert(
      "Error loading face detection models. Please check console for details."
    );
    loadingElement.style.display = "none"; // Hide loading spinner even on error
  }
}

// Start webcam stream
async function startVideo() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: {} });
    video.srcObject = stream;
    console.log("Webcam started");
  } catch (error) {
    console.error("Error accessing webcam:", error);
    alert("Could not access webcam. Please check your camera permissions.");
  }
}

// Start emotion detection
function startDetection() {
  if (isDetecting) return;

  isDetecting = true;
  startButton.disabled = true;
  stopButton.disabled = false;
  snapshotButton.disabled = false;

  // Reset FPS counter
  lastDetectionTime = performance.now();
  frameCount = 0;

  // Start detection loop
  detectInterval = setInterval(detectEmotions, 100);

  // Start FPS update interval
  fpsUpdateInterval = setInterval(updateFPS, 1000);
}

// Stop emotion detection
function stopDetection() {
  if (!isDetecting) return;

  isDetecting = false;
  clearInterval(detectInterval);
  clearInterval(fpsUpdateInterval);

  // Clear the canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Reset UI
  startButton.disabled = false;
  stopButton.disabled = true;
  faceCountElement.textContent = "0";
  dominantEmotionElement.textContent = "None";
  detectionFpsElement.textContent = "0";

  // Reset emotion meters
  resetEmotionMeters();
}

// Reset all emotion meters to 0%
function resetEmotionMeters() {
  emotions.forEach((emotion) => {
    updateEmotionMeter(emotion, 0);
  });
}

// Update the FPS counter
function updateFPS() {
  if (!isDetecting) return;

  const now = performance.now();
  const elapsed = now - lastDetectionTime;
  fps = Math.round((frameCount * 1000) / elapsed);

  detectionFpsElement.textContent = fps;

  // Reset for next second
  frameCount = 0;
  lastDetectionTime = now;
}

// Take a snapshot of the current video frame with emotion overlay
function takeSnapshot() {
  if (!video.srcObject) return;

  // Create a temporary canvas to capture the snapshot
  const snapshotCanvas = document.createElement("canvas");
  snapshotCanvas.width = video.videoWidth;
  snapshotCanvas.height = video.videoHeight;
  const snapshotCtx = snapshotCanvas.getContext("2d");

  // Draw the video frame
  snapshotCtx.drawImage(
    video,
    0,
    0,
    snapshotCanvas.width,
    snapshotCanvas.height
  );

  // Copy the emotion detection overlays from the main canvas
  snapshotCtx.drawImage(
    canvas,
    0,
    0,
    snapshotCanvas.width,
    snapshotCanvas.height
  );

  // Convert to data URL and create download link
  const dataURL = snapshotCanvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataURL;
  link.download = `emotion-snapshot-${new Date()
    .toISOString()
    .replace(/[:.]/g, "-")}.png`;
  link.click();
}

// Detect emotions on faces
async function detectEmotions() {
  if (!isDetecting) return;

  // Increment frame counter for FPS calculation
  frameCount++;

  try {
    // Detect all faces in the video with their expressions
    const detections = await faceapi
      .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    // Update face count
    faceCountElement.textContent = detections.length;

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Reset emotion meters if no faces detected
    if (detections.length === 0) {
      resetEmotionMeters();
      dominantEmotionElement.textContent = "None";
      return;
    }

    // Find the largest face for the emotion meters (assume it's the main subject)
    let mainFaceIndex = 0;
    let maxFaceArea = 0;

    detections.forEach((detection, index) => {
      const box = detection.detection.box;
      const area = box.width * box.height;
      if (area > maxFaceArea) {
        maxFaceArea = area;
        mainFaceIndex = index;
      }
    });

    // Update emotion meters for the main face
    const mainFaceExpressions = detections[mainFaceIndex].expressions;
    let topExpression = null;
    let topProbability = 0;

    // Update each emotion meter
    emotions.forEach((emotion) => {
      const probability = mainFaceExpressions[emotion];
      updateEmotionMeter(emotion, probability);

      if (probability > topProbability) {
        topExpression = emotion;
        topProbability = probability;
      }
    });

    // Update dominant emotion display
    dominantEmotionElement.textContent = topExpression
      ? topExpression.charAt(0).toUpperCase() + topExpression.slice(1)
      : "None";

    // Draw bounding boxes and emotion labels for each detected face
    detections.forEach((detection) => {
      // Get face box
      const box = detection.detection.box;

      // Find the emotion with highest probability
      const expressions = detection.expressions;
      let faceTopExpression = null;
      let faceTopProbability = 0;

      for (const emotion of emotions) {
        if (expressions[emotion] > faceTopProbability) {
          faceTopExpression = emotion;
          faceTopProbability = expressions[emotion];
        }
      }

      // Draw bounding box
      const boxColor = emotionColors[faceTopExpression] || "white";
      drawFaceBox(box, boxColor);

      // Draw emotion label
      drawEmotionLabel(box, faceTopExpression, faceTopProbability, boxColor);
    });
  } catch (error) {
    console.error("Error in emotion detection:", error);
  }
}

// Update an emotion meter with the given probability
function updateEmotionMeter(emotion, probability) {
  const percentage = Math.round(probability * 100);
  emotionBars[emotion].style.width = `${percentage}%`;
  emotionPercentages[emotion].textContent = `${percentage}%`;
}

// Draw a face bounding box
function drawFaceBox(box, color) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.stroke();
}

// Draw an emotion label
function drawEmotionLabel(box, emotion, probability, color) {
  const percentage = Math.round(probability * 100);
  const labelText = `${emotion} (${percentage}%)`;
  const labelWidth = ctx.measureText(labelText).width + 20;

  // Background for label
  ctx.fillStyle = color;
  ctx.fillRect(box.x, box.y - 30, labelWidth, 30);

  // Label text
  ctx.fillStyle = "white";
  ctx.font = "16px 'Segoe UI', sans-serif";
  ctx.fillText(labelText, box.x + 10, box.y - 10);
}

// Event listeners
startButton.addEventListener("click", startDetection);
stopButton.addEventListener("click", stopDetection);
snapshotButton.addEventListener("click", takeSnapshot);

// Initialize the app
async function init() {
  console.log("Initializing application...");

  // Make sure faceapi is defined
  if (typeof faceapi === "undefined") {
    console.error(
      "Face API is not loaded. Please check your internet connection and reload the page."
    );
    alert(
      "Face API could not be loaded. Please check your internet connection and reload the page."
    );
    loadingElement.style.display = "none"; // Hide loading spinner
    return;
  }

  // Initially disable buttons
  startButton.disabled = true;
  stopButton.disabled = true;
  snapshotButton.disabled = true;

  // Show loading spinner
  loadingElement.style.display = "block";

  // Create models directory (no longer needed but kept for logging)
  createModelsDirectory();

  // Start video stream
  await startVideo();

  // Initialize face detection models
  await initFaceAPI();

  // Initialize emotion meters
  resetEmotionMeters();
}

// Check if models directory exists
async function createModelsDirectory() {
  console.log("Setting up model directory...");
  // We'll now rely on the server to create the models directory
  // The actual model files will be downloaded by face-api.js
}
