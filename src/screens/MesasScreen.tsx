import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { ALERT_TYPE, Dialog } from "react-native-alert-notification";
import { Picker } from "@react-native-picker/picker";
import { PencilIcon, TrashIcon } from "lucide-react-native";

interface Mesa {
  id?: string;
  numero: string;
  categoria: string;
  sillas: string;
  estado: string;
}

export default function MesasScreen() {
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMesa, setEditingMesa] = useState<Mesa | null>(null);

  const [numero, setNumero] = useState("");
  const [categoria, setCategoria] = useState("Dentro");
  const [sillas, setSillas] = useState("");
  const [estado, setEstado] = useState("Libre");

  useEffect(() => {
    loadMesas();
  }, []);

  const loadMesas = async () => {
    const snapshot = await getDocs(collection(db, "mesas"));
    const mesaList = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Mesa),
    }));
    setMesas(mesaList);
  };

  const saveMesa = async () => {
    if (!numero || !categoria || !sillas || !estado) {
      Dialog.show({
        type: ALERT_TYPE.WARNING,
        title: "Campos incompletos",
        textBody: "Por favor completa todos los campos.",
      });
      return;
    }

    try {
      if (editingMesa) {
        const ref = doc(db, "mesas", editingMesa.id!);
        await updateDoc(ref, { numero, categoria, sillas, estado });
        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Mesa actualizada",
          textBody: "Los cambios fueron guardados.",
          button: "OK",
          onPressButton: () => {
            Dialog.hide();
            setModalVisible(false);
            setEditingMesa(null);
            clearForm();
            loadMesas();
          },
        });
      } else {
        await addDoc(collection(db, "mesas"), {
          numero,
          categoria,
          sillas,
          estado,
        });
        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Mesa creada",
          textBody: "La mesa se agregó correctamente.",
          button: "OK",
          onPressButton: () => {
            Dialog.hide();
            setModalVisible(false);
            clearForm();
            loadMesas();
          },
        });
      }
    } catch (error) {
      Dialog.show({
        type: ALERT_TYPE.DANGER,
        title: "Error",
        textBody: "No se pudo guardar la mesa.",
      });
    }
  };

  const clearForm = () => {
    setNumero("");
    setCategoria("Dentro");
    setSillas("");
    setEstado("Libre");
  };

  const deleteMesa = async (id?: string) => {
    if (!id) return;
    Dialog.show({
      type: ALERT_TYPE.WARNING,
      title: "Eliminar mesa",
      textBody: "¿Deseas eliminar esta mesa?",
      button: "Sí, eliminar",
      onPressButton: async () => {
        await deleteDoc(doc(db, "mesas", id));
        loadMesas();
        Dialog.hide();
      },
    });
  };

  const openEditModal = (mesa: Mesa) => {
    setEditingMesa(mesa);
    setNumero(mesa.numero);
    setCategoria(mesa.categoria);
    setSillas(mesa.sillas);
    setEstado(mesa.estado);
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: Mesa }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 1 }]}>{item.numero}</Text>
      <Text style={[styles.cell, { flex: 2 }]}>{item.categoria}</Text>
      <Text style={[styles.cell, { flex: 1 }]}>{item.sillas}</Text>
      <Text style={[styles.cell, { flex: 1 }]}>{item.estado}</Text>
      <View style={[styles.cell, { flex: 2, flexDirection: "row" }]}>
        <TouchableOpacity
          onPress={() => openEditModal(item)}
          style={styles.editButton}
        >
          <PencilIcon size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => deleteMesa(item.id)}
          style={styles.deleteButton}
        >
          <TrashIcon size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MESAS</Text>

      <View style={styles.header}>
        <Text style={[styles.headerText, { flex: 1 }]}>N°</Text>
        <Text style={[styles.headerText, { flex: 2 }]}>Categoria</Text>
        <Text style={[styles.headerText, { flex: 1 }]}>Sillas</Text>
        <Text style={[styles.headerText, { flex: 1 }]}>Estado</Text>
        <Text style={[styles.headerText, { flex: 2 }]}>Acción</Text>
      </View>

      <FlatList
        data={mesas}
        keyExtractor={(item) => item.id || Math.random().toString()}
        renderItem={renderItem}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addButtonText}>AGREGAR MESA</Text>
      </TouchableOpacity>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingMesa ? "Editar Mesa" : "Agregar Mesa"}
            </Text>

            <TextInput
              placeholder="Número de mesa"
              value={numero}
              onChangeText={setNumero}
              keyboardType="numeric"
              style={styles.input}
            />
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={categoria}
                onValueChange={(itemValue) => setCategoria(itemValue)}
                style={styles.picker}
                dropdownIconColor="#555"
              >
                <Picker.Item label="Dentro" value="Dentro" />
                <Picker.Item label="Afuera" value="Afuera" />
                <Picker.Item label="VIP" value="VIP" />
              </Picker>
            </View>

            <TextInput
              placeholder="Cantidad de sillas"
              value={sillas}
              onChangeText={setSillas}
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={estado}
                onValueChange={(itemValue) => setEstado(itemValue)}
                style={styles.picker}
                dropdownIconColor="#555"
              >
                <Picker.Item label="Libre" value="Libre" />
                <Picker.Item label="Ocupado" value="Ocupado" />
                <Picker.Item label="Reservado" value="Reservado" />
              </Picker>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF7043" }]}
                onPress={saveMesa}
              >
                <Text style={styles.modalButtonText}>
                  {editingMesa ? "Actualizar" : "Guardar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#aaa" }]}
                onPress={() => {
                  setModalVisible(false);
                  setEditingMesa(null);
                  clearForm();
                }}
              >
                <Text style={styles.modalButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F0",
    padding: 20,
    paddingTop: 80,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 30,
  },
  header: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
    paddingBottom: 5,
    marginBottom: 10,
  },
  headerText: { fontWeight: "bold", color: "#555", textAlign: "center" },
  row: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 2,
  },
  cell: { textAlign: "center", alignSelf: "center" },
  editButton: {
    backgroundColor: "#FF9800",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  editButtonText: { color: "#fff", fontWeight: "600" },
  deleteButton: {
    backgroundColor: "#E53935",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  deleteButtonText: { color: "#fff", fontWeight: "bold" },
  addButton: {
    backgroundColor: "#FF7043",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 30,
  },
  addButtonText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 14,
    width: "85%",
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: 10,
  },
  modalButton: {
    paddingVertical: 10,
    borderRadius: 10,
    width: "40%",
    alignItems: "center",
  },
  modalButtonText: { color: "#fff", fontWeight: "bold" },
  pickerContainer: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: "#fff",
    overflow: "hidden",
  },

  picker: {
    color: "#333",
  },
});
