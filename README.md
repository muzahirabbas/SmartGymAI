# SmartGym-AI

SmartGym is a web-based application that acts as a virtual fitness trainer. It uses your webcam to track your movements and provide real-time feedback on your exercise form. The application leverages machine learning (PoseNet) to analyze your posture and guide you through various exercises, ensuring you perform them correctly and effectively.

## Features

*   **Real-time Pose Estimation:** SmartGym uses TensorFlow.js and PoseNet to detect and analyze your body posture in real-time through your webcam.
*   **3D Avatar Feedback:** A 3D avatar (VRM model) mirrors your movements, providing you with a visual representation of your form.
*   **Exercise Guidance:** The application guides you through exercises, displaying images of the correct posture to follow.
*   **Repetition Counting:** SmartGym automatically counts your exercise repetitions.
*   **Performance Matching:** It calculates a match percentage to show how closely your pose aligns with the correct exercise form.
*   **User-friendly Interface:** A simple and intuitive interface for users to input their information and start their workout.

## Technology Stack

*   **Frontend:** HTML, CSS, JavaScript
*   **Machine Learning:**
    *   [TensorFlow.js](https://www.tensorflow.org/js)
    *   [PoseNet](https://github.com/tensorflow/tfjs-models/tree/master/posenet)
*   **3D Rendering:**
    *   [three.js](https://threejs.org/)
*   **JavaScript Libraries:**
    *   [jQuery](https://jquery.com/)
    *   [skel.js](https://getskel.com/) (for responsive design)

## How to Use

1.  **Open `index.html`:** Launch the application by opening the `index.html` file in your web browser.
2.  **Enter Your Information:**
    *   Enter your name in the "Name" field.
    *   Enter your gender in the "Gender" field. This will determine the 3D avatar used.
    *   Select an exercise from the dropdown menu.
3.  **Start Your Workout:** Click the "Get Started" button.
4.  **Allow Webcam Access:** Your browser will prompt you for permission to use your webcam. Allow access to proceed.
5.  **Follow the Guide:**
    *   The main screen will show your webcam feed and a 3D avatar that mimics your movements.
    *   An image on the right will display the correct exercise posture.
    *   Follow the posture in the image to perform the exercise.
    *   The application will track your repetitions and display the count.
    *   You will also see a "Matched" percentage, indicating the accuracy of your form.
6.  **Complete the Exercise:** Once you have completed the set number of repetitions, a confirmation message will appear, and you will be redirected to the home page.

## File Structure

```
SmartGym/
├── index.html              # The main landing page
├── Play.html               # The page where the exercise happens
├── assets/                 # Contains 3D models and other assets
│   ├── loading.gif
│   └── VRoid.vrm
│   └── VRoid2.vrm
├── css/                    # Stylesheets for the application
│   ├── style.css
│   └── ...
├── ExercisesData/          # (Presumably for exercise-related data)
├── fonts/                  # Font files
├── images/                 # Image files
├── js/                     # JavaScript files
│   ├── main.js             # The core application logic
│   ├── pose.js             # Pose estimation related code
│   ├── pose_util.js        # Utility functions for pose estimation
│   ├── loaders/            # Loaders for 3D models
│   │   ├── GLTFLoader.js
│   │   └── VRMLoader.js
│   └── ...
└── README.md               # This file
```

## Dependencies

The application uses several external JavaScript libraries, which are included via CDNs or are present in the `js/` directory:

*   **three.js:** For 3D graphics.
*   **dat-gui:** For creating a GUI to control variables.
*   **TensorFlow.js:** For machine learning.
*   **PoseNet:** For pose estimation.
*   **jQuery:** For DOM manipulation.
*   **skel.js:** For responsive layout.

All dependencies are already configured in the HTML files.

## Future Enhancements

*   **Add More Exercises:** Expand the range of exercises available in the application.
*   **User Profiles:** Implement user accounts to save workout history and track progress over time.
*   **Improved Feedback:** Provide more detailed feedback on which specific body parts are out of alignment.
*   **Gamification:** Add points, badges, and leaderboards to make workouts more engaging.
*   **Customizable Workouts:** Allow users to create their own workout routines.
