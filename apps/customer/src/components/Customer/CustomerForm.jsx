import React, { useState, useEffect } from "react";
import { Box, Button, Chip, Dialog, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";

import { useFormik } from "formik";
import * as Yup from "yup";
import { PhoneNumberUtil } from "google-libphonenumber";
import AddressToggle from "../AddressToggle";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Cancel";
import { createCustomer, updateCustomer } from "../../services/CustomerService";

import Checkbox from "@mui/material/Checkbox";
import { useTranslation } from "react-i18next";
import { fetchCitiesByState, fetchCountries, fetchStatesByCountry, GenericHeader, InputSelectField, InputTextField, InputTextLabel, GoogleMapComponent } from "@tms/shared";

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
  customer_name: Yup.string().required("Customer name is required"),
  customer_branch: Yup.string().required("Customer type is required"),

  // address_line_1: Yup.string().required("Address line 1 is required"),
  // address_line_2: Yup.string().required("Address line 2 is required"),
  // country: Yup.string().required("Country is required"),
  // province: Yup.string().required("Province is required"),
  // city: Yup.string().required("City is required"),
  // zip_code: Yup.string().required("Zip code is required"),
  contact_person_name: Yup.string().required("Contact person name is required"),
  contact_person_email: Yup.string().email("Invalid email format").required("Contact person email is required"),
  contact_person_phone: Yup.string()
    .required("Contact person phone is required")
    .test("is-valid-phone", "Invalid phone number", (value) => isPhoneValid(value)),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  phone: Yup.string()
    .required("Phone is required")
    .test("is-valid-phone", "Invalid phone number", (value) => isPhoneValid(value)),
  alternative_phone: Yup.string()
    .test(
      "is-valid-alt-phone",
      "Invalid alternative phone number",
      (value) => !value || isPhoneValid(value) // Allow empty or validate if provided
    )
    .notRequired() // Field is not required
    .nullable() // Allow null value
    .transform((value) => (value === "" ? null : value)), // Transform empty string to null if needed
  pickupLocations: Yup.array().min(1, "At least one pickup location is required").required("Pickup location is required"),
  deliveryLocations: Yup.array().min(1, "At least one delivery location is required").required("Delivery location is required"),
  // designation: Yup.string().required("Designation is required"),
});

export const locationValidationSchema = Yup.object().shape({
  source: Yup.string().required("Source is required"), // 'manual' or 'map'
  address_line_1: Yup.string().when("locaton_source", {
    is: "manual",
    then: (schema) => schema.required("Address Line 1 is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  address_line_2: Yup.string().when("locaton_source", {
    is: "manual",
    then: (schema) => schema.required("Address Line 2 is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  country: Yup.string().required("Country is required"),
  province: Yup.string().required("Province is required"),
  city: Yup.string().when("locaton_source", {
    is: "manual",
    then: (schema) => schema.required("City is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  address: Yup.string().when("locaton_source", {
    is: "map",
    then: (schema) => schema.required("Address is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
});

const validationSchemaV2 = Yup.object({
  customer_name: Yup.string().required("Customer name is required"),
  customer_branch: Yup.string().required("Customer branch is required"),
  address_line_1: Yup.string().required("Address line 1 is required"),
  address_line_2: Yup.string().required("Address line 2 is required"),
  country: Yup.string().required("Country is required"),
  province: Yup.string().required("Province is required"),
  city: Yup.string().required("City is required"),
  zip_code: Yup.string().required("Zip code is required"),
  contact_person_name: Yup.string().required("Contact person name is required"),
  contact_person_email: Yup.string().email("Invalid email format").required("Contact person email is required"),
  contact_person_phone: Yup.string()
    .required("Contact person phone is required")
    .test("is-valid-phone", "Invalid phone number", (value) => isPhoneValid(value)),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  phone: Yup.string()
    .required("Phone is required")
    .test("is-valid-phone", "Invalid phone number", (value) => isPhoneValid(value)),
  alternative_phone: Yup.string()
    .test(
      "is-valid-alt-phone",
      "Invalid alternative phone number",
      (value) => !value || isPhoneValid(value) // Allow empty or validate if provided
    )
    .notRequired() // Field is not required
    .nullable() // Allow null value
    .transform((value) => (value === "" ? null : value)), // Transform empty string to null if needed
  pickupLocations: Yup.array().min(1, "At least one pickup location is required").required("Pickup location is required"),
  deliveryLocations: Yup.array().min(1, "At least one delivery location is required").required("Delivery location is required"),
  // designation: Yup.string().required("Designation is required"),
});

const CustomerForm = ({ onCancelClick, snackbar, setSnackbar, getAllCustomersData, selectedCustomer }) => {
  const { t } = useTranslation("customer");
  const [isShowMap, setIsShowMap] = useState(false);
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [query, setQuery] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("PICKUP");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedLocationDetails, setSelectedLocationDetails] = useState(null);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const tenentId = localStorage.getItem("tenentId");
  const userId = localStorage.getItem("userId");

  const formik = useFormik({
    initialValues: {
      customer_name: selectedCustomer?.customerName || "",
      customer_branch: selectedCustomer?.branchName || "",
      address: "",
      address_line_1: "",
      address_line_2: "",
      city: "",
      zip_code: "",
      country: "",
      province: "",
      contact_person_name: selectedCustomer?.contactPersonName || "",
      contact_person_email: selectedCustomer?.contactPersonEmail || "",
      contact_person_phone: selectedCustomer?.contactPersonContact || "",
      email: selectedCustomer?.emailAddress || "",
      phone: selectedCustomer?.contactInfo || "",
      alternative_phone: selectedCustomer?.altPhoneNumber || "",
      pickupLocations: selectedCustomer?.pickupLocations || [],
      deliveryLocations: selectedCustomer?.deliveryLocations || [],
    },
    validationSchema: validationSchema,
    onSubmit: async (data) => {
      try {
        const pickupLocations = locations.filter((loc) => loc.locationType === "PICKUP");
        const deliveryLocations = locations.filter((loc) => loc.locationType === "DELIVERY");
        const billingLocations = locations.filter((loc) => loc.locationType === "BILLING");
        const payload = {
          customerName: data.customer_name,
          branchName: data.customer_branch,
          contactInfo: data.phone,
          billingAddress: "",
          shippingAddress: "",
          tenantId: tenentId,
          createdBy: userId,
          updatedBy: "",
          customerType: data.customer_type,
          emailAddress: data.email,
          faxNumber: "",
          altPhoneNumber: data.alternative_phone,
          website: "",
          contactPersonName: data.contact_person_name,
          contactPersonContact: data.contact_person_phone,
          contactPersonEmail: data.contact_person_email,
          contactPersonFaxNumber: "",
          contactPersonAltPhoneNumber: "",
          // locations: locations,
          pickupLocations,
          deliveryLocations,
          isActive: true,
        };
        if (selectedCustomer) {
          const response = await updateCustomer(selectedCustomer.customerId, payload);
          if (response) {
            getAllCustomersData();
            setSnackbar({
              open: true,
              message: "Customer updated successfully!",
              severity: "success",
            });
            // setOpen(false);
            onCancelClick();
          }
        } else {
          const response = await createCustomer(payload);
          if (response) {
            getAllCustomersData();
            setSnackbar({
              open: true,
              message: "Customer added successfully!",
              severity: "success",
            });
            // setOpen(false);
            onCancelClick();
          }
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: "Error creating customer. Please try again.",
          severity: "error",
        });
      }
    },
  });

  const typeExists = locations.some((loc) => loc.locationType === selectedAddress);

  const handleDelete = (idx) => {
    setLocations((prevLocations) => prevLocations.filter((_, index) => index !== idx));
  };

  const addLocations = (newLocation) => {
    // console.log({ newLocation, isShowMap });
    if (isShowMap) {
      const updatedLocation = {
        ...newLocation,
        locationType: selectedAddress,
        ...(selectedAddress === "PICKUP" &&
          formik.values.pickupLocations?.[0]?.id && {
            id: formik.values.pickupLocations[0].id,
          }),
        ...(selectedAddress === "DELIVERY" &&
          formik.values.deliveryLocations?.[0]?.id && {
            id: formik.values.deliveryLocations[0].id,
          }),
      };

      // console.log({ updatedLocation });
      // Update Formik locations based on type
      if (selectedAddress === "PICKUP") {
        formik.setFieldValue("pickupLocations", [updatedLocation]);
      } else if (selectedAddress === "DELIVERY") {
        formik.setFieldValue("deliveryLocations", [updatedLocation]);
      } else if (selectedAddress === "BILLING") {
        formik.setFieldValue("billingLocations", [updatedLocation]);
      }
      setLocations((prevLocations) => [...prevLocations, updatedLocation]);
      setSelectedLocation(null);
      setQuery("");
    } else {
      const location = {
        street: formik.values.address_line_1,
        area: formik.values.address_line_2,
        city: formik.values.city,
        province: formik.values.province,
        country: formik.values.country,
        postalCode: formik.values.zip_code,
        locationType: selectedAddress,
      };
      // Update Formik locations based on type
      if (selectedAddress === "PICKUP") {
        formik.setFieldValue("pickupLocations", [location]);
      } else if (selectedAddress === "DELIVERY") {
        formik.setFieldValue("deliveryLocations", [location]);
      } else if (selectedAddress === "BILLING") {
        formik.setFieldValue("billingLocations", [location]);
      }
      setLocations((prevLocations) => [...prevLocations, location]);
      formik.setFieldValue("address_line_1", "");
      formik.setFieldValue("address_line_2", "");
      formik.setFieldValue("country", "");
      formik.setFieldValue("city", "");
      formik.setFieldValue("zip_code", "");
      formik.setFieldValue("province", "");
    }
  };
  useEffect(() => {
    fetchCountries().then(setCountries);
  }, []);

  useEffect(() => {
    if (formik.values.country) {
      fetchStatesByCountry(formik.values.country).then(setStates);
      // setSelectedState(""); // Reset state and cities on country change
      formik.setFieldValue("province", "");
      setCities([]);
    }
  }, [formik.values.country]);

  useEffect(() => {
    if (formik.values.province) {
      fetchCitiesByState(formik.values.country, formik.values.province).then(setCities);
    }
  }, [formik.values.province]);

  useEffect(() => {
    if (selectedCustomer) {
      const pickupLocation = selectedCustomer.pickupLocations?.[0] || null;
      const deliveryLocation = selectedCustomer.deliveryLocations?.[0] || null;

      const combinedLocations = [];
      if (pickupLocation) {
        combinedLocations.push({
          ...pickupLocation,
          lat: pickupLocation.latitude,
          lng: pickupLocation.longitude,
        });
      }
      if (deliveryLocation) {
        combinedLocations.push({
          ...deliveryLocation,
          lat: deliveryLocation.latitude,
          lng: deliveryLocation.longitude,
        });
      }

      setLocations(combinedLocations);
    }
  }, [selectedCustomer]);

  return (
    <Box bgcolor={"#FFFFFF"} m={{ xs: 0, md: 2 }} p={2} borderRadius={2}>
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader
          title={selectedCustomer ? t("updateCustomer") : t("addCustomer")}
          onBackClick={onCancelClick}
          isEdit={!!selectedCustomer}
          id={selectedCustomer?.customerId}
          created_at={selectedCustomer?.createdAt}
        />
        <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
          <Box flex={1}>
            <Typography fontWeight={600} fontSize={"14px"}>
              Customer Details
            </Typography>
            <Box bgcolor={"#F7F7F7"} my={2} p={2} borderRadius={2}>
              <Box flex={1}>
                <InputTextLabel isRequired={true} labelText={"Customer Name"} />
                <InputTextField
                  name="customer_name"
                  isError={formik.touched.customer_name && formik.errors.customer_name}
                  helperText={formik.touched.customer_name && formik.errors.customer_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.customer_name}
                />
              </Box>
              <Box flex={1} mt={2}>
                <InputTextLabel isRequired={true} labelText={"Customer Branch"} />
                <InputTextField
                  name="customer_branch"
                  isError={formik.touched.customer_branch && formik.errors.customer_branch}
                  helperText={formik.touched.customer_branch && formik.errors.customer_branch}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.customer_branch}
                />
              </Box>
              <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} mt={2} gap={2}>
                <Box>
                  <InputTextLabel isRequired={true} labelText={"Phone Number"} />
                  <InputTextField
                    name="phone"
                    isError={formik.touched.phone && formik.errors.phone}
                    helperText={formik.touched.phone && formik.errors.phone}
                    allowPhoneOnly={true}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.phone}
                  />
                </Box>
                <Box>
                  <InputTextLabel labelText={"Alternative Phone"} />
                  <InputTextField
                    name="alternative_phone"
                    isError={formik.values.alternative_phone !== "" && formik.errors.alternative_phone}
                    helperText={formik.values.alternative_phone !== "" && formik.errors.alternative_phone}
                    allowPhoneOnly={true}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder={"+947xxxxxxxx"}
                    value={formik.values.alternative_phone}
                  />
                </Box>
              </Box>
              <Box mt={2}>
                <InputTextLabel isRequired={true} labelText={"Email"} />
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

            <Typography fontWeight={600} fontSize={"14px"}>
              Primary Contact Details
            </Typography>
            <Box bgcolor={"#F7F7F7"} mt={2} p={2} borderRadius={2}>
              <Box>
                <InputTextLabel isRequired={true} labelText={"Contact Person Name"} />
                <InputTextField
                  name="contact_person_name"
                  isError={formik.touched.contact_person_name && formik.errors.contact_person_name}
                  helperText={formik.touched.contact_person_name && formik.errors.contact_person_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.contact_person_name}
                />
              </Box>
              <Box mt={2}>
                <InputTextLabel isRequired={true} labelText={"Phone Number"} />
                <InputTextField
                  name="contact_person_phone"
                  isError={formik.touched.contact_person_phone && formik.errors.contact_person_phone}
                  helperText={formik.touched.contact_person_phone && formik.errors.contact_person_phone}
                  allowPhoneOnly={true}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder={"+947xxxxxxxx"}
                  value={formik.values.contact_person_phone}
                />
              </Box>
              <Box mt={2}>
                <InputTextLabel isRequired={true} labelText={"Email"} />
                <InputTextField
                  name="contact_person_email"
                  isError={formik.touched.contact_person_email && formik.errors.contact_person_email}
                  helperText={formik.touched.contact_person_email && formik.errors.contact_person_email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.contact_person_email}
                />
              </Box>

              {/* <Box mt={2}>
                <InputTextLabel labelText={"Alternative Phone"} />
                <InputTextField
                  name="alternative_phone"
                  isError={formik.values.alternative_phone !== "" && formik.errors.alternative_phone}
                  helperText={formik.values.alternative_phone !== "" && formik.errors.alternative_phone}
                  formik={formik}
                  allowPhoneOnly={true}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </Box>
              <Box mt={2}>
                <InputTextLabel labelText={"Designation"} />
                <InputTextField name="designation" formik={formik} onChange={formik.handleChange} onBlur={formik.handleBlur} />
              </Box> */}
            </Box>
          </Box>
          <Box flex={2} display={"flex"} flexDirection={"column"}>
            <Typography fontWeight={600} fontSize={"14px"}>
              Address Details
            </Typography>

            <Box bgcolor={"#F7F7F7"} my={2} p={2} flex={1} borderRadius={2}>
              <AddressToggle selectedAddress={selectedAddress} setSelectedAddress={setSelectedAddress} locations={locations} />
              <Box my={2} display={"flex"} flexDirection={{ xs: "column", md: "row" }} justifyContent={"space-between"}>
                <Box display={"flex"} alignItems={"center"} gap={1}>
                  {selectedAddress == "PICKUP" && (
                    <>
                      <Checkbox />
                      <Typography
                        sx={{
                          fontSize: "14px",
                        }}
                      >
                        Pickup address same as{" "}
                        <Typography
                          component={"span"}
                          sx={{
                            color: "primary.main",
                            fontSize: "14px",
                            cursor: "pointer",
                          }}
                        >
                          Warehouse Address
                        </Typography>
                      </Typography>
                    </>
                  )}
                </Box>
                <Typography
                  variant="subtitle1"
                  gutterBottom
                  onClick={() => {
                    setIsShowMap(!isShowMap);
                    if (isShowMap) {
                      formik.setFieldValue("location_source", "map");
                    } else {
                      formik.setFieldValue("location_source", "manual");
                    }
                  }}
                  sx={{
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: "primary.main",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                >
                  {isShowMap ? "Enter Manually" : "(Select location from map)"}
                </Typography>
              </Box>
              {isShowMap ? (
                <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
                  <Box flex={1}>
                    <Box>
                      <InputTextLabel labelText={"Address"} />
                      <InputTextField
                        name="address"
                        value={(selectedLocation && selectedLocation.address) || ""}
                        // isError={formik.touched.contact_person_name && formik.errors.contact_person_name}
                        // helperText={formik.touched.contact_person_name && formik.errors.contact_person_name}
                        formik={formik}
                        isDisabled={true}
                      />
                    </Box>
                    <Box mt={2}>
                      <InputTextLabel labelText={"Country"} />
                      <InputTextField
                        name="country"
                        value={(selectedLocation && selectedLocation.country) || ""}
                        // isError={formik.touched.email && formik.errors.email} helperText={formik.touched.email && formik.errors.email}
                        formik={formik}
                        isDisabled={true}
                      />
                    </Box>
                    <Box mt={2}>
                      <InputTextLabel labelText={"Province"} />
                      <InputTextField
                        name="province"
                        value={(selectedLocation && selectedLocation.province) || ""}
                        // isError={formik.touched.phone && formik.errors.phone} helperText={formik.touched.phone && formik.errors.phone}
                        formik={formik}
                        isDisabled={true}
                      />
                    </Box>
                  </Box>
                  <Box flex={1} display={"flex"} flexDirection={"row"} gap={2} borderRadius={2}>
                    <GoogleMapComponent
                      onLocationSelect={(location) => {
                        formik.setFieldValue("address", location.address);
                        formik.setFieldValue("country", location.country);
                        formik.setFieldValue("province", location.province);
                      }}
                      locations={locations}
                      setLocations={setLocations}
                      selectedLocation={selectedLocation}
                      setSelectedLocation={setSelectedLocation}
                      query={query}
                      setQuery={setQuery}
                    />
                  </Box>
                </Box>
              ) : (
                <Box width={"100%"}>
                  <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2}>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"Address Line 1"} />
                      <InputTextField
                        name="address_line_1"
                        value={formik.values.address_line_1}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isError={formik.touched.address_line_1 && formik.errors.address_line_1}
                        helperText={formik.touched.address_line_1 && formik.errors.address_line_1}
                        isDisabled={typeExists}
                      />
                    </Box>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"Address Line 2"} />
                      <InputTextField
                        name="address_line_2"
                        value={formik.values.address_line_2}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isError={formik.touched.address_line_2 && formik.errors.address_line_2}
                        helperText={formik.touched.address_line_2 && formik.errors.address_line_2}
                        isDisabled={typeExists}
                      />
                    </Box>
                  </Box>
                  <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"Country"} />
                      <InputSelectField
                        name="country"
                        optionList={countries}
                        valueKey="name"
                        labelKey="name"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isError={formik.touched.country && formik.errors.country}
                        helperText={formik.touched.country && formik.errors.country}
                        value={formik.values.country}
                        isDisabled={typeExists}
                      />
                    </Box>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"Province"} />
                      <InputSelectField
                        name="province"
                        optionList={states}
                        valueKey="name"
                        labelKey="name"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isError={formik.touched.province && formik.errors.province}
                        helperText={formik.touched.province && formik.errors.province}
                        value={formik.values.province}
                        isDisabled={typeExists}
                      />
                    </Box>
                  </Box>
                  <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"City"} />
                      <InputSelectField
                        name="city"
                        optionList={cities}
                        valueKey="name"
                        labelKey="name"
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isError={formik.touched.city && formik.errors.city}
                        helperText={formik.touched.city && formik.errors.city}
                        value={formik.values.city}
                        isDisabled={typeExists}
                      />
                    </Box>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"Zip Code"} />
                      <InputTextField
                        name="zip_code"
                        formik={formik}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isError={formik.touched.zip_code && formik.errors.zip_code}
                        helperText={formik.touched.zip_code && formik.errors.zip_code}
                        value={formik.values.zip_code}
                        isDisabled={typeExists}
                      />
                    </Box>
                  </Box>
                  <Box display={"flex"} flexDirection={{ xs: "column", md: "row" }} gap={2} mt={2}>
                    <Box flex={1}>
                      <InputTextLabel isRequired={true} labelText={"Geofence"} />
                      <InputSelectField
                        name="geofence"
                        // optionList={cities}
                        // valueKey="id"
                        // labelKey="name"
                        // onChange={formik.handleChange}
                        // onBlur={formik.handleBlur}
                        // isError={formik.touched.city && formik.errors.city}
                        // helperText={formik.touched.city && formik.errors.city}
                      />
                    </Box>
                    <Box flex={1}></Box>
                  </Box>
                </Box>
              )}
              <Box display={"flex"} justifyContent={"space-between"}>
                <Typography
                  sx={{
                    color: "#d32f2f",
                    fontSize: "0.75rem",
                  }}
                >
                  {formik.touched.pickupLocations && formik.errors.pickupLocations}
                </Typography>
                <Typography
                  sx={{
                    color: "#d32f2f",
                    fontSize: "0.75rem",
                  }}
                >
                  {formik.touched.deliveryLocations && formik.errors.deliveryLocations}
                </Typography>
              </Box>
              <Box gap={2} display="flex" justifyContent="flex-end" width={"100%"} mt={2}>
                <Button sx={{ textTransform: "none", color: "#CACACA" }}>Clear</Button>
                <Button
                  sx={{ textTransform: "none" }}
                  variant="contained"
                  endIcon={<AddIcon />}
                  disabled={
                    typeExists ||
                    (isShowMap && selectedLocation == null) ||
                    (!isShowMap &&
                      (formik.values.address_line_1 == "" ||
                        formik.values.address_line_2 == "" ||
                        formik.values.country == "" ||
                        formik.values.province == "" ||
                        formik.values.zip_code == "" ||
                        formik.values.city == ""))
                  }
                  onClick={() => addLocations(selectedLocation)}
                >
                  Add
                </Button>
              </Box>

              <Stack direction="row" spacing={1}>
                {locations.map((location, idx) => {
                  if (location.locationType !== selectedAddress) return null;

                  return (
                    <Chip
                      key={idx}
                      label={`Location ${idx + 1}`} // 👈 Using the full array's index
                      onClick={() => {
                        setSelectedLocationDetails(location);
                        setOpenDialog(true);
                      }}
                      onDelete={() => handleDelete(idx, selectedAddress)}
                      deleteIcon={<DeleteIcon sx={{ color: "#0E4E97" }} />}
                      sx={{
                        backgroundColor: "#DDEDFF",
                        color: "#0E4E97",
                        fontWeight: 500,
                      }}
                    />
                  );
                })}
              </Stack>

              <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Location Details</DialogTitle>
                <DialogContent>
                  {selectedLocationDetails && (
                    <Stack spacing={1}>
                      <div>
                        <strong>Street:</strong> {selectedLocationDetails.street || "N/A"}
                      </div>
                      <div>
                        <strong>Area:</strong> {selectedLocationDetails.area || "N/A"}
                      </div>
                      <div>
                        <strong>City:</strong> {selectedLocationDetails.city || "N/A"}
                      </div>
                      <div>
                        <strong>State:</strong> {selectedLocationDetails.state || "N/A"}
                      </div>
                      <div>
                        <strong>Postal Code:</strong> {selectedLocationDetails.postalCode || "N/A"}
                      </div>
                      <div>
                        <strong>Country:</strong> {selectedLocationDetails.country || "N/A"}
                      </div>
                      <div>
                        <strong>Latitude:</strong> {selectedLocationDetails.latitude}
                      </div>
                      <div>
                        <strong>Longitude:</strong> {selectedLocationDetails.longitude}
                      </div>
                    </Stack>
                  )}
                </DialogContent>
              </Dialog>
            </Box>
            <Box display="flex" gap={2} p={2} bgcolor={"#F7F7F7"} borderRadius={2} mb={{ xs: 5, md: 0 }}>
              <Button sx={{ textTransform: "none" }} color="error" onClick={onCancelClick}>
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
        </Box>
      </form>
    </Box>
  );
};

export default CustomerForm;
