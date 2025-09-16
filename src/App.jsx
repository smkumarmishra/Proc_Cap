import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import Proctoring from "./components/Proctoring";
import Footer from "./components/Footer";
import Header from "./components/Header";


function App() {
  return (
    <>
      <Header />
      <div className="px-2">
        <Proctoring />
        <Footer className="fixed bottom-0 left-0 w-full bg-blue-600 text-white text-center py-3 shadow-lg" />
      </div>
    </>
  );
}

export default App;
