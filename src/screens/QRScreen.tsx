import React, { useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export default function QRScreen() {
  const qrRef = useRef<any>(null);
  const menuDelDia = "https://menuqr.app/menu/dia123";

  const handleGeneratePDF = async () => {
    try {
      // Generamos el código QR en base64 (imagen incrustada)
      const qrData = await new Promise<string>((resolve, reject) => {
        qrRef.current?.toDataURL((data: string) => {
          if (data) resolve(data);
          else reject("Error al generar QR");
        });
      });

      // Estructura HTML del PDF
      const html = `
        <html>
          <body style="text-align: center; font-family: Arial; padding: 40px;">
            <h1 style="color: #FF7A00;">MENÚ DEL DÍA</h1>
            <img src="data:image/png;base64,${qrData}" 
                 style="width: 200px; height: 200px; margin: 30px auto;" />
            <p style="font-size: 16px;">Escanear con su celular para ver el menú</p>
          </body>
        </html>
      `;

      // Generar el PDF
      const { uri } = await Print.printToFileAsync({ html });

      // Compartir el PDF
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert("PDF generado", `Archivo guardado en:\n${uri}`);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo generar el PDF.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>QR del Menú del Día</Text>

      <View style={styles.qrContainer}>
        <QRCode value={menuDelDia} size={220} getRef={qrRef} />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleGeneratePDF}>
        <Text style={styles.buttonText}>DESCARGAR PDF</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F4",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FF7A00",
    marginBottom: 30,
  },
  qrContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 40,
  },
  button: {
    backgroundColor: "#FF7A00",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
