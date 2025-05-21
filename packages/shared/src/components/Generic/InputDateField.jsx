import * as React from "react";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

const InputDateField = ({ disableFuture, disablePast, isError, helperText, name, onChange, onBlur, value, isDisabled }) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <DatePicker
        disableFuture={disableFuture}
        disablePast={disablePast}
        onChange={onChange}
        onBlur={onBlur}
        value={value}
        disabled={isDisabled}
        slotProps={{
          textField: {
            name: name,
            size: "small", // reduces height
            sx: {
              width: "100%",
              fontSize: "0.875rem", // smaller text
              "& .MuiInputBase-input": {
                padding: "8px 10px", // control input padding
                backgroundColor: isDisabled ? "#CACACA" : "#fff",
              },
            },
            error: isError,
            helperText: helperText,
          },
        }}
      />
    </LocalizationProvider>
  );
};

export default InputDateField;
