import React from "react";

export default function Footer() {
  return (
    <footer className="bg-white border-t">
      <div className="container mx-auto px-4 py-3 text-sm text-gray-500 text-center font-bold">
        © {new Date().getUTCFullYear()} AI Video Proctoring System Demo — Frontend
        Prototype
        <br />
        <marquee
          behavior=""
          direction=""
          className="bg-gray-400 text-black py-1- mt-1"
        >
          There will be some changes in the future
        </marquee>
      </div>
    </footer>
  );
}
