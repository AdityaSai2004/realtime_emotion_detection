# Installation and Run Instructions

1. Open terminal in this directory
2. Run `npm install` to install dependencies
3. Run `npm start` to start the server
4. Open http://localhost:3000 in your browser

## Camera Access

- Make sure to allow camera access when prompted by the browser
- If you don't see the camera prompt, check your browser settings and ensure camera permissions are enabled

## Troubleshooting

### Model Loading Issues

If you encounter the error "failed to fetch: (404) Not Found" for model files:

1. Stop the server (Ctrl+C in the terminal)
2. Run `npm run clean-start` to clean the models directory and restart the server
3. If issues persist, verify model files are present by running `npm run check-models`

### Common Issues

- If you encounter any issues with face detection, try using a well-lit environment
- For optimal performance, use Google Chrome or Microsoft Edge
- If models fail to load, check your internet connection

### Debugging

- Press F12 in your browser to open the developer tools
- Check the console tab for any error messages
- Try reloading the page after the server has fully started
