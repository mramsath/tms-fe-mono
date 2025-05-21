import React from "react";
// import Header from "mfe_customer/Header";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { PhoneNumberUtil } from "google-libphonenumber";
import DriverPageV2 from "./DriverPageV2";
import { useTranslation } from "react-i18next";
import { createDriver, updateDriver } from "../../services/DriverService";
import { GenericHeader, InputDateField, InputSelectField, InputTextField, InputTextLabel } from "@tms/shared";

const phoneUtil = PhoneNumberUtil.getInstance();
const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch (error) {
    return false;
  }
};

const validationSchema = Yup.object({
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string().required("Last name is required"),
  date_of_birth: Yup.date().nullable().required("Date of birth is required"),
  gender: Yup.string().required("Gender is required"),
  nic: Yup.string()
    .matches(/^(\d{9}[VvXx]|\d{12})$/, "NIC must be 9 digits followed by V/X or 12-digit number")
    .required("NIC is required"),
  blood_group: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, "Enter a valid blood group")
    .nullable()
    .notRequired(),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  primary_phone_number: Yup.string()
    .required("Primary phone number is required")
    .test("is-valid-phone", "Invalid primary phone number", (value) => (value ? isPhoneValid(value) : false)),
  secondary_phone_number: Yup.string()
    .required("Secondary phone number is required")
    .test("is-valid-emergency", "Invalid secondary phone number", (value) => (value ? isPhoneValid(value) : true)),
  address: Yup.string().required("Address is required"),
  license_no: Yup.string().required("License number is required"),
  license_validity: Yup.date().required("License validity is required"),
  license_type: Yup.string().required("License type is required"),
  vehicle_categories_eligible: Yup.array().min(1, "At least one vehicle category must be selected").required("Vehicle category is required"),

  hire_date: Yup.date().nullable().required("Hire date is required"),
  status: Yup.string().required("Status is required"),
  health_condition: Yup.string().required("Health condition is required"),
});

const DriverForm = ({ onCancelClick, snackbar, setSnackbar, getAllDriversData, selectedDriver }) => {
  const [showDriverPage, setShowDriverPage] = React.useState(false);

  const { t } = useTranslation("driver");

  const drivingLicenseTypes = [
    { label: "Learner's Permit", value: "learners_permit" },
    { label: "Motorcycle License", value: "motorcycle" },
    { label: "Light Motor Vehicle (LMV)", value: "lmv" },
    { label: "Heavy Motor Vehicle (HMV)", value: "hmv" },
    { label: "Commercial Driver's License (CDL)", value: "cdl" },
    { label: "Passenger Vehicle License", value: "passenger_vehicle" },
    { label: "Tractor License", value: "tractor" },
    { label: "Bus Driver License", value: "bus" },
    { label: "Taxi Driver License", value: "taxi" },
    { label: "International Driving Permit (IDP)", value: "idp" },
  ];

  const genderList = [
    { label: "Male", value: "male" },
    { label: "Female", value: "female" },
  ];

  const statusList = [
    { label: "Active", value: true },
    { label: "Inactive", value: false },
  ];

  const eligibleVehicles = [
    { label: "Sedan", value: "sedan" },
    { label: "SUV", value: "suv" },
    { label: "Hatchback", value: "hatchback" },
    { label: "Convertible", value: "convertible" },
    { label: "Coupe", value: "coupe" },
    { label: "Minivan", value: "minivan" },
    { label: "Pickup Truck", value: "pickup_truck" },
    { label: "Electric", value: "electric" },
    { label: "Hybrid", value: "hybrid" },
    { label: "Motorcycle", value: "motorcycle" },
    { label: "Van", value: "van" },
    { label: "Wagon", value: "wagon" },
  ];

  const healthConditions = [
    { label: "Healthy", value: "healthy" },
    { label: "Unhealthy", value: "unhealthy" },
  ];

  const handleFormikChange = (formik, name) => (newValue) => {
    formik.setFieldValue(name, newValue);
  };

  const handleFormikBlur = (formik, name) => () => {
    formik.setFieldTouched(name, true);
  };

  const formik = useFormik({
    initialValues: {
      first_name: selectedDriver?.firstName || "",
      last_name: selectedDriver?.lastName || "",
      date_of_birth: selectedDriver?.dateOfBirth ? new Date(selectedDriver.dateOfBirth) : null,
      gender: selectedDriver?.gender || "",
      nic: selectedDriver?.nationalId || "",
      blood_group: selectedDriver?.bloodGroup || "",
      email: selectedDriver?.email || "",
      primary_phone_number: selectedDriver?.primaryPhoneNumber || "",
      secondary_phone_number: selectedDriver?.secondaryPhoneNumber || "",
      address: selectedDriver?.address || "",
      license_no: selectedDriver?.licenseNumber || "",
      license_type: selectedDriver?.licenseType || "",
      license_validity: selectedDriver?.licenseValidity ? new Date(selectedDriver.licenseValidity) : null,
      vehicle_categories_eligible: selectedDriver?.vehicleCategories || [],
      status: selectedDriver?.active || "",
      hire_date: selectedDriver?.hireDate ? new Date(selectedDriver.hireDate) : null,
      health_condition: selectedDriver?.healthCondition || "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          firstName: values.first_name,
          lastName: values.last_name,
          dateOfBirth: values.date_of_birth, // format if needed
          nationalId: values.nic,
          gender: values.gender,
          bloodGroup: values.blood_group,
          licenseNumber: values.license_no,
          licenseValidity: values.license_validity, // format if needed
          licenseType: values.license_type,
          primaryPhoneNumber: values.primary_phone_number,
          secondaryPhoneNumber: values.secondary_phone_number,
          email: values.email,
          address: values.address,
          vehicleCategories: values.vehicle_categories_eligible,
          hireDate: values.hire_date, // format if needed
          healthCondition: values.health_condition,
          active: values.status === "active" || values.status === true, // adjust based on input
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

            // setOpen(false);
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

            // setOpen(false);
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

  // if (showDriverPage) {
  //   return <DriverPageV2 />;
  // }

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
                    name="first_name"
                    isError={formik.touched.first_name && formik.errors.first_name}
                    helperText={formik.touched.first_name && formik.errors.first_name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.first_name}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Last Name"} />
                  <InputTextField
                    name="last_name"
                    isError={formik.touched.last_name && formik.errors.last_name}
                    helperText={formik.touched.last_name && formik.errors.last_name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.last_name}
                  />
                </Box>
              </Box>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Date of Birth"} />
                  <InputDateField
                    disableFuture={true}
                    name="date_of_birth"
                    isError={formik.touched.date_of_birth && formik.errors.date_of_birth}
                    helperText={formik.touched.date_of_birth && formik.errors.date_of_birth}
                    onChange={handleFormikChange(formik, "date_of_birth")}
                    onBlur={handleFormikBlur(formik, "date_of_birth")}
                    value={formik.values.date_of_birth}
                  />
                  {/* <InputTextField
                    name="date_of_birth"
                    isError={formik.touched.date_of_birth && formik.errors.date_of_birth}
                    helperText={formik.touched.date_of_birth && formik.errors.date_of_birth}
                    formik={formik}
                  /> */}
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
                    name="nic"
                    isError={formik.touched.nic && formik.errors.nic}
                    helperText={formik.touched.nic && formik.errors.nic}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.nic}
                  />
                </Box>
                <Box flex={1}>
                  <InputTextLabel labelText={"Blood Group"} />
                  <InputTextField
                    name="blood_group"
                    isError={formik.touched.blood_group && formik.errors.blood_group}
                    helperText={formik.touched.blood_group && formik.errors.blood_group}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder={"A+ / A- / B+ / B- / AB+ / AB- / O+ / O-"}
                    value={formik.values.blood_group}
                  />
                </Box>
              </Box>
            </Box>
            <Typography fontWeight={600}>Contanct Information</Typography>
            <Box bgcolor={"#F7F7F7"} my={2} p={2} borderRadius={2}>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
                <Box flex={1}>
                  <InputTextLabel isRequired={true} labelText={"Primary Phone Number"} />
                  <InputTextField
                    name="primary_phone_number"
                    isError={formik.touched.primary_phone_number && formik.errors.primary_phone_number}
                    helperText={formik.touched.primary_phone_number && formik.errors.primary_phone_number}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    allowPhoneOnly={true}
                    placeholder={"+947xxxxxxxx"}
                    value={formik.values.primary_phone_number}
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
                    name="secondary_phone_number"
                    isError={formik.touched.secondary_phone_number && formik.errors.secondary_phone_number}
                    helperText={formik.touched.secondary_phone_number && formik.errors.secondary_phone_number}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    allowPhoneOnly
                    placeholder={"+947xxxxxxxx"}
                    value={formik.values.secondary_phone_number}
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
                    name="license_no"
                    isError={formik.touched.license_no && formik.errors.license_no}
                    helperText={formik.touched.license_no && formik.errors.license_no}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.license_no}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"License Validity"} />

                  <InputDateField
                    name="license_validity"
                    isError={formik.touched.license_validity && formik.errors.license_validity}
                    helperText={formik.touched.license_validity && formik.errors.license_validity}
                    onChange={handleFormikChange(formik, "license_validity")}
                    onBlur={handleFormikBlur(formik, "license_validity")}
                    value={formik.values.license_validity}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"License Type"} />
                  <InputSelectField
                    name="license_type"
                    isError={formik.touched.license_type && formik.errors.license_type}
                    helperText={formik.touched.license_type && formik.errors.license_type}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={drivingLicenseTypes}
                    value={formik.values.license_type}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Vehicle Categories Eligible"} />
                  <InputSelectField
                    name="vehicle_categories_eligible"
                    isError={formik.touched.vehicle_categories_eligible && formik.errors.vehicle_categories_eligible}
                    helperText={formik.touched.vehicle_categories_eligible && formik.errors.vehicle_categories_eligible}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={eligibleVehicles}
                    multiple={true}
                    value={formik.values.vehicle_categories_eligible}
                  />
                </Box>

                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Hire Date"} />
                  <InputDateField
                    name="hire_date"
                    isError={formik.touched.hire_date && formik.errors.hire_date}
                    helperText={formik.touched.hire_date && formik.errors.hire_date}
                    onChange={handleFormikChange(formik, "hire_date")}
                    onBlur={handleFormikBlur(formik, "hire_date")}
                    disablePast={true}
                    value={formik.values.hire_date}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Health Condition"} />
                  <InputSelectField
                    name="health_condition"
                    isError={formik.touched.health_condition && formik.errors.health_condition}
                    helperText={formik.touched.health_condition && formik.errors.health_condition}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={healthConditions}
                    value={formik.values.health_condition}
                  />
                </Box>
                <Box mt={2}>
                  <InputTextLabel isRequired={true} labelText={"Active/Inactive"} />
                  <InputSelectField
                    name="status"
                    isError={formik.touched.status && formik.errors.status}
                    helperText={formik.touched.status && formik.errors.status}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    optionList={statusList}
                    value={formik.values.status}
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
