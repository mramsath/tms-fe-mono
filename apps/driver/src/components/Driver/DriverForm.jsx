import React from "react";
// import Header from "mfe_customer/Header";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import DriverPageV2 from "./DriverPageV2";
import { useTranslation } from "react-i18next";
import { createDriver, updateDriver } from "../../services/DriverService";
import { GenericHeader, InputDateField, InputSelectField, InputTextField, InputTextLabel } from "@tms/shared";
import { 
  drivingLicenseTypes, 
  genderList, 
  statusList, 
  eligibleVehicles, 
  healthConditions 
} from "../../constants/driverOptions";
import { formValidationSchema } from "../../validation/driverValidation";

const DriverForm = ({ onCancelClick, snackbar, setSnackbar, getAllDriversData, selectedDriver }) => {
  const [showDriverPage, setShowDriverPage] = React.useState(false);
  const { t } = useTranslation("driver");

  const handleFormikChange = (formik, name) => (newValue) => {
    formik.setFieldValue(name, newValue);
  };

  const handleFormikBlur = (formik, name) => () => {
    formik.setFieldTouched(name, true);
  };

  const formik = useFormik({
    initialValues: {
      firstName: selectedDriver?.firstName || "",
      lastName: selectedDriver?.lastName || "",
      dateOfBirth: selectedDriver?.dateOfBirth ? new Date(selectedDriver.dateOfBirth) : null,
      gender: selectedDriver?.gender || "",
      nationalId: selectedDriver?.nationalId || "",
      bloodGroup: selectedDriver?.bloodGroup || "",
      email: selectedDriver?.email || "",
      primaryPhoneNumber: selectedDriver?.primaryPhoneNumber || "",
      secondaryPhoneNumber: selectedDriver?.secondaryPhoneNumber || "",
      address: selectedDriver?.address || "",
      licenseNumber: selectedDriver?.licenseNumber || "",
      licenseType: selectedDriver?.licenseType || "",
      licenseValidity: selectedDriver?.licenseValidity ? new Date(selectedDriver.licenseValidity) : null,
      vehicleCategories: selectedDriver?.vehicleCategories || [],
      active: selectedDriver?.active || "",
      hireDate: selectedDriver?.hireDate ? new Date(selectedDriver.hireDate) : null,
      healthCondition: selectedDriver?.healthCondition || "",
    },
    validationSchema: formValidationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          firstName: values.firstName,
          lastName: values.lastName,
          dateOfBirth: values.dateOfBirth,
          nationalId: values.nationalId,
          gender: values.gender,
          bloodGroup: values.bloodGroup,
          licenseNumber: values.licenseNumber,
          licenseValidity: values.licenseValidity,
          licenseType: values.licenseType,
          primaryPhoneNumber: values.primaryPhoneNumber,
          secondaryPhoneNumber: values.secondaryPhoneNumber,
          email: values.email,
          address: values.address,
          vehicleCategories: values.vehicleCategories,
          hireDate: values.hireDate,
          healthCondition: values.healthCondition,
          active: values.active === "active" || values.active === true,
        };
        
        if (selectedDriver) {
          const response = await updateDriver(selectedDriver.id, payload);
          if (response) {
            getAllDriversData();
            setSnackbar({
              open: true,
              message: "Driver updated successfully!",
              severity: "success",
            });
            onCancelClick();
          }
        } else {
          const response = await createDriver(payload);
          if (response) {
            getAllDriversData();
            setSnackbar({
              open: true,
              message: "Driver added successfully!",
              severity: "success",
            });
            onCancelClick();
          }
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: "Error creating driver. Please try again.",
          severity: "error",
        });
      }
    },
  });

  return (
    <Box bgcolor={"#FFFFFF"} m={{ xs: 0, md: 2 }} p={2} borderRadius={2} height={{ xs: "79vh", md: "83.5vh" }} overflow={"auto"}>
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader
          title={selectedDriver ? t("updateDriver") : t("addDriver")}
          onBackClick={onCancelClick}
          isEdit={!!selectedDriver}
          id={selectedDriver?.id}
          created_at={selectedDriver?.createdAt}
        />
        <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
          <Box flex={2}>
            <Typography fontWeight={600}>Driver Details</Typography>
            <Box bgcolor={"#F7F7F7"} my={2} p={2} borderRadius={2}>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"First Name"} />
                  <InputTextField
                    name="firstName"
                    isError={formik.touched.firstName && formik.errors.firstName}
                    helperText={formik.touched.firstName && formik.errors.firstName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.firstName}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Last Name"} />
                  <InputTextField
                    name="lastName"
                    isError={formik.touched.lastName && formik.errors.lastName}
                    helperText={formik.touched.lastName && formik.errors.lastName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.lastName}
                  />
                </Box>
              </Box>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Date of Birth"} />
                  <InputDateField
                    disableFuture={true}
                    name="dateOfBirth"
                    isError={formik.touched.dateOfBirth && formik.errors.dateOfBirth}
                    helperText={formik.touched.dateOfBirth && formik.errors.dateOfBirth}
                    onChange={handleFormikChange(formik, "dateOfBirth")}
                    onBlur={handleFormikBlur(formik, "dateOfBirth")}
                    value={formik.values.dateOfBirth}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Gender"} />
                  <InputSelectField
                    name="gender"
                    isError={formik.touched.gender && formik.errors.gender}
                    helperText={formik.touched.gender && formik.errors.gender}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={genderList}
                    value={formik.values.gender}
                  />
                </Box>
              </Box>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"National ID Number"} />
                  <InputTextField
                    name="nationalId"
                    isError={formik.touched.nationalId && formik.errors.nationalId}
                    helperText={formik.touched.nationalId && formik.errors.nationalId}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.nationalId}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel labelText={"Blood Group"} />
                  <InputTextField
                    name="bloodGroup"
                    isError={formik.touched.bloodGroup && formik.errors.bloodGroup}
                    helperText={formik.touched.bloodGroup && formik.errors.bloodGroup}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder={"A+ / A- / B+ / B- / AB+ / AB- / O+ / O-"}
                    value={formik.values.bloodGroup}
                  />
                </Box>
              </Box>
            </Box>
            <Typography fontWeight={600}>Contact Information</Typography>
            <Box bgcolor={"#F7F7F7"} my={2} p={2} borderRadius={2}>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Primary Phone Number"} />
                  <InputTextField
                    name="primaryPhoneNumber"
                    isError={formik.touched.primaryPhoneNumber && formik.errors.primaryPhoneNumber}
                    helperText={formik.touched.primaryPhoneNumber && formik.errors.primaryPhoneNumber}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    allowPhoneOnly={true}
                    placeholder={"+947xxxxxxxx"}
                    value={formik.values.primaryPhoneNumber}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Email Address"} />
                  <InputTextField
                    name="email"
                    isError={formik.touched.email && formik.errors.email}
                    helperText={formik.touched.email && formik.errors.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.email}
                  />
                </Box>
              </Box>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Secondary Phone Number"} />
                  <InputTextField
                    name="secondaryPhoneNumber"
                    isError={formik.touched.secondaryPhoneNumber && formik.errors.secondaryPhoneNumber}
                    helperText={formik.touched.secondaryPhoneNumber && formik.errors.secondaryPhoneNumber}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    allowPhoneOnly
                    placeholder={"+947xxxxxxxx"}
                    value={formik.values.secondaryPhoneNumber}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Address"} />
                  <InputTextField
                    name="address"
                    isError={formik.touched.address && formik.errors.address}
                    helperText={formik.touched.address && formik.errors.address}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.address}
                  />
                </Box>
              </Box>
            </Box>
            <Box display={{ xs: "none", md: "flex" }} gap={2} p={2} bgcolor={"#F7F7F7"} mt={4} borderRadius={2}>
              <Button sx={{ textTransform: "none" }} color="error" onClick={() => setShowDriverPage(true)}>
                Cancel
              </Button>
              <Box gap={2} display="flex" justifyContent="flex-end" width={"100%"}>
                <Button sx={{ textTransform: "none" }} variant="contained" style={{ backgroundColor: "#313131", color: "#FFFFFF" }} onClick={formik.handleReset}>
                  Clear
                </Button>
                <Button sx={{ textTransform: "none" }} type="submit" variant="contained" color="primary">
                  Save
                </Button>
              </Box>
            </Box>
          </Box>
          <Box flex={1}>
            <Typography fontWeight={600}>License and Employment Details</Typography>
            <Box bgcolor={"#F7F7F7"} my={2} p={2} borderRadius={2} display={"flex"} flexDirection={"row"}>
              <Box gap={2} width={"100%"}>
                <Box>
                  <InputTextLabel isRequired={true} labelText={"License Number"} />
                  <InputTextField
                    name="licenseNumber"
                    isError={formik.touched.licenseNumber && formik.errors.licenseNumber}
                    helperText={formik.touched.licenseNumber && formik.errors.licenseNumber}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.licenseNumber}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"License Validity"} />
                  <InputDateField
                    name="licenseValidity"
                    isError={formik.touched.licenseValidity && formik.errors.licenseValidity}
                    helperText={formik.touched.licenseValidity && formik.errors.licenseValidity}
                    onChange={handleFormikChange(formik, "licenseValidity")}
                    onBlur={handleFormikBlur(formik, "licenseValidity")}
                    value={formik.values.licenseValidity}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"License Type"} />
                  <InputSelectField
                    name="licenseType"
                    isError={formik.touched.licenseType && formik.errors.licenseType}
                    helperText={formik.touched.licenseType && formik.errors.licenseType}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={drivingLicenseTypes}
                    value={formik.values.licenseType}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Vehicle Categories Eligible"} />
                  <InputSelectField
                    name="vehicleCategories"
                    isError={formik.touched.vehicleCategories && formik.errors.vehicleCategories}
                    helperText={formik.touched.vehicleCategories && formik.errors.vehicleCategories}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={eligibleVehicles}
                    multiple={true}
                    value={formik.values.vehicleCategories}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Hire Date"} />
                  <InputDateField
                    name="hireDate"
                    isError={formik.touched.hireDate && formik.errors.hireDate}
                    helperText={formik.touched.hireDate && formik.errors.hireDate}
                    onChange={handleFormikChange(formik, "hireDate")}
                    onBlur={handleFormikBlur(formik, "hireDate")}
                    value={formik.values.hireDate}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Health Condition"} />
                  <InputSelectField
                    name="healthCondition"
                    isError={formik.touched.healthCondition && formik.errors.healthCondition}
                    helperText={formik.touched.healthCondition && formik.errors.healthCondition}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={healthConditions}
                    value={formik.values.healthCondition}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Active/Inactive"} />
                  <InputSelectField
                    name="active"
                    isError={formik.touched.active && formik.errors.active}
                    helperText={formik.touched.active && formik.errors.active}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={statusList}
                    value={formik.values.active}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
          <Box display={{ xs: "flex", md: "none" }} gap={2} p={2} bgcolor={"#F7F7F7"} mb={4} borderRadius={2}>
            <Button sx={{ textTransform: "none" }} color="error" onClick={() => setShowDriverPage(true)}>
              Cancel
            </Button>
            <Box gap={2} display="flex" justifyContent="flex-end" width={"100%"}>
              <Button sx={{ textTransform: "none" }} variant="contained" style={{ backgroundColor: "#313131", color: "#FFFFFF" }} onClick={formik.handleReset}>
                Clear
              </Button>
              <Button sx={{ textTransform: "none" }} type="submit" variant="contained" color="primary">
                Save
              </Button>
            </Box>
          </Box>
        </Box>
      </form>
    </Box>
  );
};

export default DriverForm;
