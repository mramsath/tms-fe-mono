import { Typography } from "@mui/material";
import React from "react";

const InputTextLabel = ({ isRequired, labelText }) => {
  return (
    <Typography
      variant="subtitle1"
      gutterBottom
      fontWeight={500}
      // color="#313131"
      sx={{
        fontFamily: '"Inter", sans-serif;',
        fontSize: "12px",
      }}
      className="text_color"
    >
      {labelText}
      {isRequired && (
        <Typography component={"span"} color="#8B322C" ml={1} fontSize={"12px"}>
          (Required)
        </Typography>
      )}
    </Typography>
  );
};

export default InputTextLabel;
