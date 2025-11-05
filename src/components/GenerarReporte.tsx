import React from "react";
import { Alert, TouchableOpacity, Text } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { getDocs, collection } from "firebase/firestore";
import { db } from "../config/firebase";
import { query, where } from "firebase/firestore";

export default function GenerarReporte({ style }) {
  const generarReporte = async () => {
    try {
      const hoy = new Date();
      const inicioDia = new Date(hoy.setHours(0, 0, 0, 0)).toISOString();
      const finDia = new Date(hoy.setHours(23, 59, 59, 999)).toISOString();

      const q = query(
        collection(db, "pedidos"),
        where("fechaHora", ">=", inicioDia),
        where("fechaHora", "<=", finDia),
        where("estado", "==", "entregado")
      );
      const pedidosSnapshot = await getDocs(q);
      const pedidosHoy = pedidosSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      if (pedidosHoy.length === 0) {
        Alert.alert("Sin pedidos", "No hay pedidos entregados hoy.");
        return;
      }

      const totalVentas = pedidosHoy.reduce(
        (acc, p) => acc + (p.total || 0),
        0
      );

      const html = `
        <html>
          <head>
            <style>
              body { font-family: Arial; padding: 20px; }
              h1 { color: #FF7A00; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
              th { background-color: #FF7A00; color: white; }
              .total { text-align: right; font-size: 18px; margin-top: 20px; font-weight: bold; }
            </style>
          </head>
          <body>
            <h1>Reporte Diario - ${hoy}</h1>
            <table>
              <tr>
                <th>Mesa</th>
                <th>Hora</th>
                <th>Total (Bs)</th>
              </tr>
              ${pedidosHoy
                .map(
                  (p) => `
                  <tr>
                    <td>${p.numeroMesa}</td>
                    <td>${new Date(p.fechaHora).toLocaleTimeString()}</td>
                    <td>${p.total.toFixed(2)}</td>
                  </tr>`
                )
                .join("")}
            </table>
            <p class="total">Total Vendido: <strong>Bs ${totalVentas.toFixed(
              2
            )}</strong></p>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo generar el reporte diario.");
    }
  };

  return (
    <TouchableOpacity style={style} onPress={generarReporte}>
      <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
        Generar Reporte Diario
      </Text>
    </TouchableOpacity>
  );
}
