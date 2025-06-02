import React, { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useTranslation } from "react-i18next";
import { PhoneNumberUtil } from "google-libphonenumber";
import { ActionButtons, GenericHeader, InputField, MapComponent } from "@tms/shared";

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
  entityName: Yup.string().required("Entity name is required"),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  phone: Yup.string().required("Phone is required").test("is-valid-phone", "Invalid phone number", isPhoneValid),
  geofence: Yup.string().required("Geofence is required"),
  addressLine1: Yup.string().required("Address line 1 is required"),
  city: Yup.string().required("City is required"),
  province: Yup.string().required("Province is required"),
});

const EntityAddForm = ({ entity, onSaveComplete }) => {
  const { t } = useTranslation("entity");
  const [isShowMap, setIsShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [query, setQuery] = useState("");

  const formik = useFormik({
    initialValues: {
      entityName: entity?.name || "",
      email: entity?.email || "",
      phone: entity?.phone || "",
      altPhone: entity?.altPhone || "",
      geofence: entity?.geofence || "",
      addressLine1: entity?.addressLine1 || "",
      addressLine2: entity?.addressLine2 || "",
      city: entity?.city || "",
      province: entity?.province || "",
      zipCode: entity?.zipCode || "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        // TODO: Implement API call
        onSaveComplete();
      } catch (error) {
        console.error("Error saving entity:", error);
      }
    },
  });

  useEffect(() => {
    if (selectedLocation) {
      formik.setFieldValue("addressLine1", selectedLocation.street || "");
      formik.setFieldValue("addressLine2", selectedLocation.area || "");
      formik.setFieldValue("city", selectedLocation.city || "");
      formik.setFieldValue("province", selectedLocation.province || "");
      formik.setFieldValue("zipCode", selectedLocation.postalCode || "");
    }
  }, [selectedLocation]);

  return (
    <Box bgcolor={"#FFFFFF"} m={{ xs: 0, md: 2 }} p={2} borderRadius={2}>
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader title={entity ? t("editEntity") : t("addEntity")} onBackClick={onSaveComplete} dateTime={{ date: "2025-01-20", time: "09:30 AM" }} />

        <Box display="flex" flexDirection={{ xs: "column", md: "row" }} gap={2}>
          <Box flex={1}>
            <Typography variant="subtitle1" gutterBottom>
              {t("entityInformation")}
            </Typography>

            <Box display="grid" gridTemplateColumns="1fr" gap={2} bgcolor="#F7F7F7" borderRadius={2} p={2}>
              <InputField
                label={t("entityName")}
                name="entityName"
                value={formik.values.entityName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.entityName && Boolean(formik.errors.entityName)}
                required={true}
              />
              <InputField
                label={t("phone")}
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                required={true}
              />
              <InputField
                label={t("email")}
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                required={true}
              />
              <InputField
                label={t("geofence")}
                name="geofence"
                value={formik.values.geofence}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.geofence && Boolean(formik.errors.geofence)}
                required={true}
              />
            </Box>
          </Box>

          <Box flex={2}>
            <Typography variant="subtitle1" gutterBottom>
              {t("addressDetails")}
            </Typography>

            <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%">
              <Box display="flex" justifyContent="flex-end" mb={2}>
                <Typography
                  variant="subtitle2"
                  onClick={() => setIsShowMap(!isShowMap)}
                  sx={{
                    textDecoration: "underline",
                    cursor: "pointer",
                    color: "primary.main",
                  }}
                >
                  {isShowMap ? t("enterManually") : t("selectFromMap")}
                </Typography>
              </Box>

              {isShowMap ? (
                <Box display="flex" flexDirection={{ xs: "column", md: "row" }} gap={2}>
                  <Box flex={1}>
                    <MapComponent selectedLocation={selectedLocation} setSelectedLocation={setSelectedLocation} query={query} setQuery={setQuery} />
                  </Box>
                  <Box flex={1} display="flex" flexDirection="column" gap={2}>
                    <InputField label={t("address")} value={selectedLocation?.address || ""} disabled={true} />
                    <InputField label={t("province")} value={selectedLocation?.province || ""} disabled={true} />
                  </Box>
                </Box>
              ) : (
                <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)" }} gap={2}>
                  <InputField
                    label={t("addressLine1")}
                    name="addressLine1"
                    value={formik.values.addressLine1}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.addressLine1 && Boolean(formik.errors.addressLine1)}
                    required={true}
                  />
                  <InputField label={t("addressLine2")} name="addressLine2" value={formik.values.addressLine2} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                  <InputField
                    label={t("city")}
                    name="city"
                    value={formik.values.city}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.city && Boolean(formik.errors.city)}
                    required={true}
                  />
                  <InputField
                    label={t("province")}
                    name="province"
                    value={formik.values.province}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.province && Boolean(formik.errors.province)}
                    required={true}
                  />
                  <InputField label={t("zipCode")} name="zipCode" value={formik.values.zipCode} onChange={formik.handleChange} onBlur={formik.handleBlur} />
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        <ActionButtons onCancel={onSaveComplete} onClear={formik.handleReset} onSave={formik.handleSubmit} />
      </form>
    </Box>
  );
};

export default EntityAddForm;
