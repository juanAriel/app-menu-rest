import React from "react";
import { View, Text } from "react-native";
import QRCode from "react-native-qrcode-svg";

export default function QRScreen() {
  const menuDelDia = "https://menuqr.app/menu/dia123";
  return (
    <View className="flex-1 items-center justify-center bg-secondary">
      <Text className="text-lg font-bold text-accent mb-4">
        QR del menú del día
      </Text>
      <QRCode value={menuDelDia} size={220} />
    </View>
  );
}
