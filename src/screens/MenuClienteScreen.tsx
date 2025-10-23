import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  TextInput,
  Switch,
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
import { PencilIcon, TrashIcon } from "lucide-react-native";

interface Menu {
  id?: string;
  nombre: string;
  descripcion: string;
  precio: string;
  disponible: boolean;
}

export default function MenusScreen() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [disponible, setDisponible] = useState(true);

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    const snapshot = await getDocs(collection(db, "menus"));
    const menuList = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Menu),
    }));
    setMenus(menuList);
  };

  const saveMenu = async () => {
    if (!nombre || !descripcion || !precio) {
      Dialog.show({
        type: ALERT_TYPE.WARNING,
        title: "Campos incompletos",
        textBody: "Por favor completa todos los campos.",
      });
      return;
    }

    try {
      if (editingMenu) {
        const ref = doc(db, "menus", editingMenu.id!);
        await updateDoc(ref, {
          nombre,
          descripcion,
          precio,
          disponible,
        });
        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Menú actualizado",
          textBody: "Los cambios fueron guardados correctamente.",
          button: "OK",
          onPressButton: () => {
          Dialog.hide();
          setModalVisible(false);
          setEditingMenu(null);
          clearForm();
          loadMenus();
        },
        });
      } else {
        await addDoc(collection(db, "menus"), {
          nombre,
          descripcion,
          precio,
          disponible,
        });
        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Menú creado",
          textBody: "El plato se agregó correctamente.",
          button: "OK",
          onPressButton: () => {
            Dialog.hide();
            setModalVisible(false);
            clearForm();
            loadMenus();
          },
        });
      }
    } catch (error) {
      Dialog.show({
        type: ALERT_TYPE.DANGER,
        title: "Error",
        textBody: "No se pudo guardar el menú.",
      });
    }
  };

  const clearForm = () => {
    setNombre("");
    setDescripcion("");
    setPrecio("");
    setDisponible(true);
  };

  const deleteMenu = async (id?: string) => {
    if (!id) return;
    Dialog.show({
      type: ALERT_TYPE.WARNING,
      title: "Eliminar menú",
      textBody: "¿Deseas eliminar este plato?",
      button: "Sí, eliminar",
      onPressButton: async () => {
        await deleteDoc(doc(db, "menus", id));
        loadMenus();
        Dialog.hide();
      },
    });
  };

  const openEditModal = (menu: Menu) => {
    setEditingMenu(menu);
    setNombre(menu.nombre);
    setDescripcion(menu.descripcion);
    setPrecio(menu.precio);
    setDisponible(menu.disponible);
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: Menu }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 2 }]}>{item.nombre}</Text>
      {/* <Text style={[styles.cell, { flex: 3 }]}>{item.descripcion}</Text> */}
      <Text style={[styles.cell, { flex: 1 }]}>${item.precio}</Text>
      <Text
        style={[
          styles.cell,
          { flex: 1, color: item.disponible ? "green" : "red", fontWeight: "bold" },
        ]}
      >
        {item.disponible ? "Sí" : "No"}
      </Text>
      <View style={[styles.cell, { flex: 2, flexDirection: "row" }]}>
        <TouchableOpacity
          onPress={() => openEditModal(item)}
          style={styles.editButton}
        >
          <PencilIcon size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => deleteMenu(item.id)}
          style={styles.deleteButton}
        >
          <TrashIcon size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MENÚS</Text>

      <View style={styles.header}>
        <Text style={[styles.headerText, { flex: 2 }]}>Nombre</Text>
        {/* <Text style={[styles.headerText, { flex: 3 }]}>Descripción</Text> */}
        <Text style={[styles.headerText, { flex: 1 }]}>Precio</Text>
        <Text style={[styles.headerText, { flex: 1 }]}>Disp.</Text>
        <Text style={[styles.headerText, { flex: 2 }]}>Acción</Text>
      </View>

      <FlatList
        data={menus}
        keyExtractor={(item) => item.id || Math.random().toString()}
        renderItem={renderItem}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.addButtonText}>AGREGAR PLATO</Text>
      </TouchableOpacity>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingMenu ? "Editar Menú" : "Agregar Menú"}
            </Text>

            <TextInput
              placeholder="Nombre del plato"
              value={nombre}
              onChangeText={setNombre}
              style={styles.input}
            />
            <TextInput
              placeholder="Descripción"
              value={descripcion}
              onChangeText={setDescripcion}
              style={styles.input}
            />
            <TextInput
              placeholder="Precio"
              value={precio}
              onChangeText={setPrecio}
              keyboardType="numeric"
              style={styles.input}
            />

            {/* Switch de disponibilidad */}
            <View style={styles.switchContainer}>
              <Text style={{ fontWeight: "bold", color: "#333" }}>Disponible:</Text>
              <Switch
                value={disponible}
                onValueChange={setDisponible}
                thumbColor={disponible ? "#4CAF50" : "#ccc"}
                trackColor={{ true: "#81C784", false: "#ccc" }}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF7043" }]}
                onPress={saveMenu}
              >
                <Text style={styles.modalButtonText}>
                  {editingMenu ? "Actualizar" : "Guardar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#aaa" }]}
                onPress={() => {
                  setModalVisible(false);
                  setEditingMenu(null);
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

// 🎨 Estilos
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
  deleteButton: {
    backgroundColor: "#E53935",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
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
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 15,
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
});
