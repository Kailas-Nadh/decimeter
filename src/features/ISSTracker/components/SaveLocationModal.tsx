import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MapPin, X } from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";

interface SaveLocationModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    latitude: number;
    longitude: number;
    description?: string;
  }) => void;
  initialValues?: {
    name?: string;
    latitude: number;
    longitude: number;
    description?: string;
  } | null;
  isEditing?: boolean;
  sourceType?: "current" | "chosen" | "custom";
}

export const SaveLocationModal: React.FC<SaveLocationModalProps> = ({
  visible,
  onClose,
  onSave,
  initialValues,
  isEditing = false,
  sourceType = "current",
}) => {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [description, setDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (visible && initialValues) {
      setName(initialValues.name ?? "");
      setLatitude(
        Number.isFinite(initialValues.latitude)
          ? initialValues.latitude.toFixed(6)
          : ""
      );
      setLongitude(
        Number.isFinite(initialValues.longitude)
          ? initialValues.longitude.toFixed(6)
          : ""
      );
      setDescription(initialValues.description ?? "");
      setErrorMessage("");
    } else if (visible) {
      setName("");
      setLatitude("");
      setLongitude("");
      setDescription("");
      setErrorMessage("");
    }
  }, [visible, initialValues]);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Please enter a name for this location");
      return;
    }

    const latNum = parseFloat(latitude);
    const lngNum = parseFloat(longitude);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setErrorMessage("Latitude must be a valid number between -90 and 90");
      return;
    }

    if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      setErrorMessage("Longitude must be a valid number between -180 and 180");
      return;
    }

    setErrorMessage("");
    onSave({
      name: trimmedName,
      latitude: latNum,
      longitude: lngNum,
      description: description.trim() || undefined,
    });
    onClose();
  };

  const getSourceBadgeText = () => {
    if (isEditing) return "Edit Location";
    switch (sourceType) {
      case "current":
        return "Using Current Location";
      case "chosen":
        return "Using Chosen Map Point";
      default:
        return "Custom Coordinates";
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: theme.background,
              borderColor: theme.backgroundElement,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View
                style={[
                  styles.iconWrap,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <MapPin size={20} color="#2196F3" />
              </View>
              <View style={styles.titleContainer}>
                <Text style={[styles.title, { color: theme.text }]}>
                  {isEditing ? "Edit Location" : "Save Location"}
                </Text>
                <Text
                  style={[
                    styles.sourceBadge,
                    { color: theme.textSecondary },
                  ]}
                >
                  {getSourceBadgeText()}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              style={[
                styles.closeButton,
                { backgroundColor: theme.backgroundElement },
              ]}
              hitSlop={8}
            >
              <X size={18} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Error banner */}
            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Name Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Location Name <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundElement,
                    color: theme.text,
                    borderColor: theme.backgroundSelected,
                  },
                ]}
                placeholder='e.g., "My college", "ISS Spotting Point"'
                placeholderTextColor={theme.textSecondary}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errorMessage) setErrorMessage("");
                }}
                autoFocus={!isEditing}
                maxLength={60}
              />
            </View>

            {/* Coordinates Row */}
            <View style={styles.coordinatesRow}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Latitude <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      color: theme.text,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}
                  placeholder="0.000000"
                  placeholderTextColor={theme.textSecondary}
                  value={latitude}
                  onChangeText={(text) => {
                    setLatitude(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Longitude <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      color: theme.text,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}
                  placeholder="0.000000"
                  placeholderTextColor={theme.textSecondary}
                  value={longitude}
                  onChangeText={(text) => {
                    setLongitude(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Description Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Description / Notes{" "}
                <Text style={styles.optional}>(Optional)</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: theme.backgroundElement,
                    color: theme.text,
                    borderColor: theme.backgroundSelected,
                  },
                ]}
                placeholder="Add notes, landmark info, or why you saved this..."
                placeholderTextColor={theme.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
            </View>

            {/* Buttons */}
            <View style={styles.buttonRow}>
              <Pressable
                onPress={onClose}
                style={[
                  styles.actionButton,
                  styles.cancelButton,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <Text
                  style={[styles.cancelButtonText, { color: theme.text }]}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSave}
                style={[styles.actionButton, styles.saveButton]}
              >
                <Text style={styles.saveButtonText}>
                  {isEditing ? "Save Changes" : "Save Location"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  sourceBadge: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "500",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingBottom: 8,
  },
  errorBanner: {
    backgroundColor: "#FFEBEE",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 14,
    borderLeftWidth: 3,
    borderLeftColor: "#E53935",
  },
  errorText: {
    color: "#D32F2F",
    fontSize: 13,
    fontWeight: "500",
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  required: {
    color: "#E53935",
  },
  optional: {
    fontSize: 12,
    fontWeight: "400",
    opacity: 0.7,
  },
  input: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    borderWidth: 1,
  },
  textArea: {
    height: 75,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: "top",
  },
  coordinatesRow: {
    flexDirection: "row",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 8,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {},
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#2196F3",
    shadowColor: "#2196F3",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
