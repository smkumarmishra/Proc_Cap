AI Video Proctoring System

An advanced AI-powered remote proctoring system built with React, TensorFlow.js, and Mediapipe.
It detects suspicious activities during online exams such as multiple faces, background objects, tab switching, audio detection (voices), and generates detailed reports.

🚀 Features

✅ Face Detection – Detects and tracks student’s face.
✅ Multiple Faces Detection – Flags if more than one person appears.
✅ Object Detection – Detects external objects (like phone, book, etc.).
✅ Tab Switching Detection – Logs when the candidate leaves the exam window.
✅ Audio Detection – Detects background voices / conversations.
✅ Proctoring Report – Generates detailed logs of all suspicious activities.
✅ PDF Report Export – Download report in PDF format after exam.
✅ Real-time Monitoring – Smooth video analysis using TensorFlow.js + Mediapipe.

🛠 Tech Stack

Frontend: React + Vite + TailwindCSS

AI Models:

Mediapipe FaceMesh (face tracking)

TensorFlow.js (BlazeFace, Object Detection, Audio processing)

PDF Generation: jsPDF

State Management: React Hooks.

Folder Structure
AI-Proctoring/
│── public/                # Static assets
│── src/
│   ├── components/
│   │   ├── Proctoring.jsx     # Main proctoring logic
│   │   ├── VideoPanel.jsx     # Displays camera & detection overlays
│   │   ├── ReportPanel.jsx    # Shows activity reports
│   ├── App.jsx                # Root component
│   ├── main.jsx               # Entry point
│── package.json
│── README.md

Installation

Clone the repository

git clone https://github.com/your-username/ai-proctoring.git
cd ai-proctoring


Install dependencies

npm install


Run the development server

npm run dev


Build for production

npm run build

▶️ Usage

Start the development server:

npm run dev


Open in browser:

http://localhost:5173


Click Start Proctoring – the system will:

Open your webcam & mic

Track face & detect suspicious activities

Record background voices

Log every event in the Report Panel

At the end, click Download Report to save a PDF of the proctoring report.



📊 Example Proctoring Report (JSON inside PDF)

{
  "timestamp": "2025-09-15T12:34:56Z",
  "events": [
    { "type": "multiple_faces", "time": "12:35:12" },
    { "type": "tab_switch", "time": "12:36:40" },
    { "type": "audio_detected", "time": "12:38:05" }
  ]
}

🔮 Future Improvements---------------------------------------------------

Live proctor dashboard for supervisors

AI voice recognition (detecting who is speaking)

Cloud storage for reports

Stronger cheating detection models.


👨‍💻 Author-----------------------------------------------------------------

Developed by [Saurbh Kumar Mishra]
📧 Contact: your-saurbhkmishra@gmail.com

🔗 LinkedIn: https://www.linkedin.com/in/saurbh-mishra/
