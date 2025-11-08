// Helper utility for Mediapipe Hands initialization

export const initMediapipeHands = async () => {
  return new Promise((resolve, reject) => {
    // Check if Mediapipe is already loaded
    if (window.Hands) {
      try {
        const hands = new window.Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        resolve(hands);
      } catch (error) {
        reject(error);
      }
    } else {
      // Wait for Mediapipe to load
      const checkInterval = setInterval(() => {
        if (window.Hands) {
          clearInterval(checkInterval);
          try {
            const hands = new window.Hands({
              locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
              }
            });

            hands.setOptions({
              maxNumHands: 2,
              modelComplexity: 1,
              minDetectionConfidence: 0.5,
              minTrackingConfidence: 0.5
            });

            resolve(hands);
          } catch (error) {
            reject(error);
          }
        }
      }, 100);

      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkInterval);
        reject(new Error('Mediapipe Hands failed to load'));
      }, 10000);
    }
  });
};

export const initCamera = (videoElement, onFrame) => {
  return new Promise((resolve, reject) => {
    if (window.Camera) {
      try {
        const camera = new window.Camera(videoElement, {
          onFrame: onFrame,
          width: 640,
          height: 480
        });
        camera.start();
        resolve(camera);
      } catch (error) {
        reject(error);
      }
    } else {
      reject(new Error('Mediapipe Camera not loaded'));
    }
  });
};

