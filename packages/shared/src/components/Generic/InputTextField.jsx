import { TextField } from "@mui/material";
import React from "react";

const InputTextField = ({ name, isError, helperText, formik, allowPhoneOnly = false, value, onChange, onBlur, isDisabled, placeholder, ...props }) => {
  const allowOnlyPhoneCharacters = (e) => {
    const allowedChars = /^[0-9+]+$/;
    if (
      e.key.length === 1 && // skip control keys like Backspace
      !allowedChars.test(e.key)
    ) {
      e.preventDefault();
    }
  };

  return (
    <TextField
      fullWidth
      name={name}
      error={isError}
      helperText={helperText}
      onChange={onChange}
      onBlur={onBlur}
      value={value}
      size="small"
      placeholder={placeholder}
      onKeyDown={allowPhoneOnly ? allowOnlyPhoneCharacters : undefined}
      inputProps={{
        inputMode: allowPhoneOnly ? "tel" : undefined,
        pattern: allowPhoneOnly ? "[0-9+]*" : undefined,
      }}
      disabled={isDisabled}
      sx={{
        "& .MuiInputBase-input": {
          backgroundColor: isDisabled ? "#CACACA" : "#fff", // your desired background color
          borderRadius: "4px",
        },
      }}
      {...props} // allow additional props like placeholder, type etc.
    />
  );
};

export default InputTextField;
