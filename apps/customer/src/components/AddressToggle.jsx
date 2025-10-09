import React from "react";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import styled from "@emotion/styled";
import { getSimpleColors } from '../utils/simpleTheme';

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

const AddressToggle = ({ selectedAddress, setSelectedAddress, locations, userEmail }) => {
  const themeColors = getSimpleColors(userEmail);
  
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

  // Create theme-aware styled components
  const ThemeToggleWrapper = styled("div")`
    background-color: ${themeColors.borderLight || '#cacaca'};
    border-radius: 5px;
    padding: 4px;
    display: flex;
    width: 100%;
  `;

  const ThemeCustomToggleButton = styled(ToggleButton)`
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
      background-color: ${themeColors.hover || '#ddedff'};
      color: ${themeColors.primary || '#0e4e97'};
      border-radius: 5px;
    }
  `;

  const ThemeBadge = styled("span")`
    background-color: ${themeColors.primary || '#0e4e97'};
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 9999px;
  `;

  return (
    <ThemeToggleWrapper>
      <FullWidthToggleGroup value={selectedAddress} exclusive onChange={handleChange}>
        <ThemeCustomToggleButton value="PICKUP">
          <Label>Pickup Address</Label>
          <ShortLabel>Pickup</ShortLabel>
          <ThemeBadge>{addressCounts.PICKUP}</ThemeBadge>
        </ThemeCustomToggleButton>

        <ThemeCustomToggleButton value="DELIVERY">
          <Label>Drop-off Address</Label>
          <ShortLabel>Drop-off</ShortLabel>
          <ThemeBadge>{addressCounts.DELIVERY}</ThemeBadge>
        </ThemeCustomToggleButton>

        <ThemeCustomToggleButton value="BILLING">
          <Label>Billing Address</Label>
          <ShortLabel>Billing</ShortLabel>
          <ThemeBadge>{addressCounts.BILLING}</ThemeBadge>
        </ThemeCustomToggleButton>
      </FullWidthToggleGroup>
    </ThemeToggleWrapper>
  );
};

export default AddressToggle;
