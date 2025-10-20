import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { User, Utensils, Table, ClipboardList, QrCode } from "lucide-react-native";

const options = [
  { name: "Usuarios", route: "Usuarios", icon: User, color: "#FFA726" },
  { name: "Menús", route: "MenuCliente", icon: Utensils, color: "#FB8C00" },
  { name: "Mesas", route: "Mesas", icon: Table, color: "#F57C00" },
  { name: "Pedidos", route: "Pedidos", icon: ClipboardList, color: "#EF6C00" },
  // { name: "QR del día", route: "QR", icon: QrCode, color: "#E65100" },
];

export default function DashboardScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Options</Text>

      <View style={styles.grid}>
        {options.map((o) => {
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
