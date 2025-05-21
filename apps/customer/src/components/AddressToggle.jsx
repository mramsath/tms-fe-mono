import React from "react";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import styled from "@emotion/styled";

// Container with padding and background
const Container = styled("div")`
  padding: 24px;
  background-color: #f3f4f6;
  border-radius: 50px;
`;

// Toggle wrapper
const ToggleWrapper = styled("div")`
  background-color: #cacaca;
  border-radius: 5px;
  padding: 4px;
  display: flex;
  width: 100%;
`;

// Full-width Toggle group
const FullWidthToggleGroup = styled(ToggleButtonGroup)`
  width: 100%;
  display: flex;
`;

// Custom Toggle button
const CustomToggleButton = styled(ToggleButton)`
  flex: 1;
  text-transform: none;
  font-weight: 500;
  padding: 10px 0;
  border: none;
  border-radius: 8px;
  color: #fff;
  background-color: transparent;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-family: "Lato", sans-serif;
  font-style: normal;

  &.Mui-selected {
    background-color: #ddedff;
    color: #0e4e97;
    border-radius: 5px;
  }
`;

// Badge component for count
const Badge = styled("span")`
  background-color: #0e4e97;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 9999px;
`;

// Responsive full label
const Label = styled("span")`
  display: none;

  @media (min-width: 640px) {
    display: inline;
  }
`;

// Responsive short label
const ShortLabel = styled("span")`
  display: inline;
  font-size: 12px;
  @media (min-width: 640px) {
    display: none;
  }
`;

const AddressToggle = ({ selectedAddress, setSelectedAddress, locations }) => {
  const handleChange = (event, newSelection) => {
    if (newSelection !== null) {
      setSelectedAddress(newSelection);
    }
  };

  const addressCounts = locations.reduce(
    (acc, loc) => {
      const type = loc.locationType;
      if (acc[type] !== undefined) {
        acc[type] += 1;
      } else {
        acc[type] = 1;
      }
      return acc;
    },
    { PICKUP: 0, DELIVERY: 0, BILLING: 0 }
  );

  return (
    <ToggleWrapper>
      <FullWidthToggleGroup value={selectedAddress} exclusive onChange={handleChange}>
        <CustomToggleButton value="PICKUP">
          <Label>Pickup Address</Label>
          <ShortLabel>Pickup</ShortLabel>
          <Badge>{addressCounts.PICKUP}</Badge>
        </CustomToggleButton>

        <CustomToggleButton value="DELIVERY">
          <Label>Drop-off Address</Label>
          <ShortLabel>Drop-off</ShortLabel>
          <Badge>{addressCounts.DELIVERY}</Badge>
        </CustomToggleButton>

        <CustomToggleButton value="BILLING">
          <Label>Billing Address</Label>
          <ShortLabel>Billing</ShortLabel>
          <Badge>{addressCounts.BILLING}</Badge>
        </CustomToggleButton>
      </FullWidthToggleGroup>
    </ToggleWrapper>
  );
};

export default AddressToggle;
