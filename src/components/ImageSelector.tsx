import React, { useState } from "react";
import { Button, View, ActivityIndicator, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

interface ImageSelectorProps {
  onSelect: (url: string) => void;
}

export default function ImageSelector({ onSelect }: ImageSelectorProps) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permiso denegado", "Se requiere acceso a la galería.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.7,
    });

    if (result.canceled) return;

    const uri = result.assets[0].uri;
    setImageUri(uri);

    try {
      setLoading(true);
      const base64 = await convertToBase64(uri);
      const uploadedUrl = await uploadToImgBB(base64);
      onSelect(uploadedUrl);
      Alert.alert("Imagen subida con éxito");
    } catch (error) {
      console.error("Error al subir la imagen:", error);
      Alert.alert("Error", "No se pudo subir la imagen.");
    } finally {
      setLoading(false);
    }
  };

  const convertToBase64 = async (uri: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = (reader.result as string).split(",")[1];
        resolve(base64data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const uploadToImgBB = async (base64: string): Promise<string> => {
    const formData = new FormData();
    formData.append("image", base64);

    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=8a40e7e4a5f5811d479a761d88baa0a4`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();
    if (!data.success) throw new Error("Error al subir a ImgBB");
    return data.data.url;
  };

  return (
    <View>
      <Button title="Seleccionar Imagen" onPress={pickImage} />
      {loading && (
        <ActivityIndicator
          size="large"
          color="#FF7043"
          style={{ marginTop: 10 }}
        />
      )}
    </View>
  );
}
