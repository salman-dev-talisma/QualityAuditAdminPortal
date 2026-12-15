import React from "react";
import page_not_found from "./assets/404.gif";

const PageNotFound = () => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        flexDirection: "column",
      }}
    >
      <img
        src={page_not_found}
        alt="No Chat Available"
        style={{
          maxWidth: "60%",
          maxHeight: "60%",
          objectFit: "contain",
        }}
      />
      <p>Sorry, you are not authorized to access this page.</p>
      <p>Sorry, the page you are looking for does not exist.</p>
    </div>
  );
};

export default PageNotFound;
