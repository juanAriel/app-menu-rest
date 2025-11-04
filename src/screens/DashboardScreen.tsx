import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { User, Utensils, Table, ClipboardList, QrCode } from "lucide-react-native";
import { useUser } from "../context/UserContext"; // 👈 importar el contexto

const allOptions = [
  { name: "Usuarios", route: "Usuarios", icon: User, color: "#FFA726", roles: ["admin"] },
  { name: "Menús", route: "MenuCliente", icon: Utensils, color: "#FB8C00", roles: ["admin"] },
  { name: "Mesas", route: "Mesas", icon: Table, color: "#F57C00", roles: ["admin"] },
  { name: "Pedidos", route: "Pedidos", icon: ClipboardList, color: "#EF6C00", roles: ["admin", "mesero", "cajero"] },
  { name: "QR menu", route: "QR", icon: QrCode, color: "#E65100", roles: ["admin", "mesero", "cajero"] },
];

export default function DashboardScreen() {
  const navigation = useNavigation();
  const { user } = useUser();

  console.log("user", user)

  const role = user?.role || "mesero"; // 👈 por si aún no carga

  // Filtrar según rol
  const visibleOptions = allOptions.filter((o) => o.roles.includes(role));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Opciones</Text>

      <View style={styles.grid}>
        {visibleOptions.map((o) => {
          const Icon = o.icon;
          return (
            <TouchableOpacity
              key={o.route}
              onPress={() => navigation.navigate(o.route as never)}
              style={[styles.card, { backgroundColor: o.color }]}
            >
              <Icon color="#fff" size={40} />
              <Text style={styles.cardText}>{o.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F0",
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 40,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "47%",
    aspectRatio: 1,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 5,
  },
  cardText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    marginTop: 8,
  },
});
