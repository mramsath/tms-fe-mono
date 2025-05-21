import React from "react";
import { ClipLoader } from "react-spinners";

const ContentLoader = () => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh", // Full viewport height
        backgroundColor: "#f5f5f5", // Optional: background color
      }}
    >
      <ClipLoader color="#053E7F" size={100} /> {/* Customize color and size */}
    </div>
  );
};

export default ContentLoader;
