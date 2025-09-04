# Real-time Emotion Detection Application

This application detects faces in real-time using your webcam and displays the emotions of each detected face with bounding boxes.

## Features

- Real-time face detection
- Emotion recognition (angry, disgusted, fearful, happy, neutral, sad, surprised)
- Multiple face detection support
- Colored bounding boxes based on detected emotion
- Simple and intuitive UI

## Technology Stack

- HTML5, CSS3, and JavaScript
- face-api.js for face detection and emotion recognition
- Express.js for serving the application

## Setup and Installation

1. Make sure you have [Node.js](https://nodejs.org/) installed on your computer

2. Clone this repository or download the files

3. Navigate to the project directory and install dependencies:

   ```
   npm install
   ```

4. Start the server:

   ```
   npm start
   ```

5. Open your browser and go to:
   ```
   http://localhost:3000
   ```

## Usage

1. When the application loads, it will ask for camera permissions. Allow access to your webcam.

2. Click the "Start Detection" button to begin emotion detection.

3. The application will draw colored bounding boxes around detected faces and display the most probable emotion for each face.

4. Click the "Stop Detection" button to pause detection.

## Requirements

- Modern web browser (Chrome, Firefox, Edge, Safari)
- Webcam
- Internet connection (initially required to download the face detection models)

## Troubleshooting

### If face detection doesn't work:

1. **Check browser console for errors**: Press F12 to open developer tools and look for any error messages.

2. **Model loading issues**:

   - Make sure your internet connection is working properly
   - Try restarting the server
   - Check if the models directory contains the model files

3. **Camera access issues**:

   - Make sure you've allowed camera access in your browser
   - Try reloading the page
   - Check if your camera is working in other applications

4. **Performance issues**:

   - Try using Chrome or Edge for better performance
   - Close other resource-intensive applications
   - Make sure your face is well-lit and clearly visible

5. **Multiple faces not detected**:
   - Ensure all faces are clearly visible and well-lit
   - Try adjusting your position or camera angle

### Common errors and solutions:

- **"faceapi is not defined"**: Make sure the face-api.js script is loaded properly in index.html.
- **Camera not starting**: Check your browser's camera permissions.
- **Models not loading**: The server should download the models automatically. If not, check the server logs.

## Notes

- The face detection models are downloaded from the face-api.js GitHub repository on first run
- Emotion detection accuracy may vary based on lighting conditions, face angle, and other factors

## Privacy

This application runs entirely in your browser. No images or detection data are sent to any server.
