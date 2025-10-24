import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { db } from "../config/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

export default function PedidosScreen() {
  const [pedidos, setPedidos] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [menus, setMenus] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [mesaSeleccionada, setMesaSeleccionada] = useState("");
  const [itemsSeleccionados, setItemsSeleccionados] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const dataPedidos = await getDocs(collection(db, "pedidos"));
    const listaPedidos = dataPedidos.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((p) => p.estado === "en espera");
    setPedidos(listaPedidos);

    const dataMesas = await getDocs(collection(db, "mesas"));
    const mesasDisponibles = dataMesas.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((m) => !listaPedidos.some((p) => p.numeroMesa === m.numero));
    setMesas(mesasDisponibles);

    const dataMenus = await getDocs(collection(db, "menus"));
    const menusDisponibles = dataMenus.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((m) => m.disponible === "si" || m.disponible === true);
    setMenus(menusDisponibles);
  };

  const toggleCantidad = (menuId, delta) => {
    setItemsSeleccionados((prev) => {
      const existente = prev.find((item) => item.id === menuId);
      if (existente) {
        const nuevaCantidad = Math.max(0, existente.cantidad + delta);
        if (nuevaCantidad === 0) {
          return prev.filter((i) => i.id !== menuId);
        }
        return prev.map((i) =>
          i.id === menuId ? { ...i, cantidad: nuevaCantidad } : i
        );
      } else {
        const menu = menus.find((m) => m.id === menuId);
        return [
          ...prev,
          {
            id: menu.id,
            nombre: menu.nombre,
            precio: parseFloat(menu.precio),
            cantidad: 1,
          },
        ];
      }
    });
  };

  const registrarPedido = async () => {
    try {
      if (!mesaSeleccionada || itemsSeleccionados.length === 0) {
        Alert.alert("Error", "Selecciona una mesa y al menos un menú");
        return;
      }

      let total = itemsSeleccionados.reduce(
        (acc, i) => acc + i.precio * i.cantidad,
        0
      );

      const pedidoRef = await addDoc(collection(db, "pedidos"), {
        numeroMesa: mesaSeleccionada,
        fechaHora: new Date().toISOString(),
        estado: "en espera",
        total,
        detalles: itemsSeleccionados,
      });

      Alert.alert("Éxito", "Pedido registrado correctamente");
      setModalVisible(false);
      setItemsSeleccionados([]);
      setMesaSeleccionada("");
      cargarDatos();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo registrar el pedido");
    }
  };

  const marcarEntregado = async (pedidoId) => {
    try {
      await updateDoc(doc(db, "pedidos", pedidoId), { estado: "entregado" });
      Alert.alert("Actualizado", "Pedido marcado como entregado");
      cargarDatos();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo actualizar el pedido");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos en espera</Text>

      <ScrollView style={{ marginTop: 20 }}>
        {pedidos.length === 0 ? (
          <Text style={{ textAlign: "center", color: "#777" }}>
            No hay pedidos pendientes
          </Text>
        ) : (
          pedidos.map((pedido) => (
            <TouchableOpacity
              key={pedido.id}
              style={styles.card}
              onPress={() => marcarEntregado(pedido.id)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.mesa}>Mesa: {pedido.numeroMesa}</Text>
                <Text style={styles.estado}>{pedido.estado}</Text>
              </View>
              {pedido.detalles?.map((d, index) => (
                <Text key={index} style={styles.detalle}>
                  {d.nombre} — cantidad: {d.cantidad}
                </Text>
              ))}
              <Text style={styles.total}>Total: ${pedido.total}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addButtonText}>AGREGAR PEDIDO</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Nuevo Pedido</Text>

          <Picker
            selectedValue={mesaSeleccionada}
            onValueChange={(itemValue) => setMesaSeleccionada(itemValue)}
            style={styles.input}
          >
            <Picker.Item label="Seleccione una mesa" value="" />
            {mesas.map((m) => (
              <Picker.Item
                key={m.id}
                label={`Mesa ${m.numero} (${m.categoria})`}
                value={m.numero}
              />
            ))}
          </Picker>

          <Text style={styles.subtitle}>Menús disponibles</Text>
          {menus.map((menu) => {
            const item = itemsSeleccionados.find((i) => i.id === menu.id);
            return (
              <View key={menu.id} style={styles.itemRow}>
                <Text style={styles.itemName}>{menu.nombre}</Text>
                <View style={styles.counter}>
                  <TouchableOpacity
                    onPress={() => toggleCantidad(menu.id, -1)}
                    style={styles.counterBtn}
                  >
                    <Text style={styles.counterText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterNumber}>
                    {item ? item.cantidad : 0}
                  </Text>
                  <TouchableOpacity
                    onPress={() => toggleCantidad(menu.id, 1)}
                    style={styles.counterBtn}
                  >
                    <Text style={styles.counterText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <Text style={styles.totalText}>
            Total: $
            {itemsSeleccionados
              .reduce((acc, i) => acc + i.precio * i.cantidad, 0)
              .toFixed(2)}
          </Text>

          <TouchableOpacity style={styles.saveButton} onPress={registrarPedido}>
            <Text style={styles.saveButtonText}>CONFIRMAR PEDIDO</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.cancelButtonText}>CANCELAR</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F8F7F4" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF7A00",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  mesa: { fontWeight: "bold", color: "#333" },
  estado: { color: "#FF7A00", fontWeight: "bold" },
  detalle: { color: "#444", fontSize: 14 },
  total: {
    fontWeight: "bold",
    textAlign: "right",
    marginTop: 6,
    color: "#000",
  },
  addButton: {
    backgroundColor: "#FF7A00",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  addButtonText: { color: "#fff", fontWeight: "bold" },
  modalContainer: { flex: 1, backgroundColor: "#F8F7F4", padding: 20 },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF7A00",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginVertical: 10,
  },
  subtitle: { fontSize: 18, fontWeight: "600", marginTop: 10, marginBottom: 8 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
  },
  itemName: { fontSize: 16 },
  counter: { flexDirection: "row", alignItems: "center" },
  counterBtn: {
    backgroundColor: "#FF7A00",
    paddingHorizontal: 8,
    borderRadius: 5,
  },
  counterText: { color: "#fff", fontWeight: "bold" },
  counterNumber: { marginHorizontal: 8, fontSize: 16, fontWeight: "bold" },
  totalText: { fontSize: 18, fontWeight: "bold", marginTop: 15 },
  saveButton: {
    backgroundColor: "#FF7A00",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: { color: "#fff", fontWeight: "bold" },
  cancelButton: {
    backgroundColor: "#ddd",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButtonText: { color: "#333", fontWeight: "bold" },
});
