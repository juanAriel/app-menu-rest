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
import { auth, db } from "../config/firebase";
import { ALERT_TYPE, Dialog } from "react-native-alert-notification";
import { PencilIcon, TrashIcon } from "lucide-react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Picker } from "@react-native-picker/picker";

interface User {
  id?: string;
  name: string;
  role: string;
  email: string;
  phone: string;
}

export default function UsuariosScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const snapshot = await getDocs(collection(db, "usuarios"));
    const userList = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as User),
    }));
    setUsers(userList);
  };

  const resetForm = () => {
    setName("");
    setRole("");
    setEmail("");
    setPhone("");
    setPassword("");
    setEditingUser(null);
  };

  const saveUser = async () => {
    if (!name || !role || (!editingUser && (!email || !phone || !password))) {
      Dialog.show({
        type: ALERT_TYPE.WARNING,
        title: "Campos vacíos",
        textBody: "Por favor completa todos los campos.",
      });
      return;
    }

    try {
      if (editingUser) {
        const ref = doc(db, "usuarios", editingUser.id!);
        await updateDoc(ref, { name, role, phone });
        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Usuario actualizado",
          textBody: "Los datos se guardaron correctamente.",
          button: "OK",
          onPressButton: () => {
            Dialog.hide();
            loadUsers();
          },
        });
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        const user = userCredential.user;

        await addDoc(collection(db, "usuarios"), {
          uid: user.uid,
          name,
          role,
          email,
          phone,
        });

        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Usuario creado",
          textBody: "Correctamente.",
          button: "OK",
          onPressButton: () => {
            Dialog.hide();
            setModalVisible(false);
            resetForm();
            loadUsers();
          },
        });
      }

      setModalVisible(false);
      resetForm();
      loadUsers();
    } catch (error) {
      Dialog.show({
        type: ALERT_TYPE.DANGER,
        title: "Error",
        textBody: "No se pudo guardar el usuario.",
      });
    }
  };

  const deleteUser = async (id?: string) => {
    if (!id) return;
    Dialog.show({
      type: ALERT_TYPE.WARNING,
      title: "Confirmar para eliminar",
      textBody: "¿Estás seguro de eliminar este usuario?",
      button: "Eliminar",
      onPressButton: async () => {
        await deleteDoc(doc(db, "usuarios", id));
        Dialog.hide();
        loadUsers();
      },
    });
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setRole(user.role);
    setEmail(user.email);
    setPhone(user.phone);
    setPassword("");
    setModalVisible(true);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.row}>
      <Text style={[styles.cell, { flex: 2 }]}>{item.name}</Text>
      <Text style={[styles.cell, { flex: 2 }]}>{item.role}</Text>
      <View
        style={[
          styles.cell,
          { flex: 2, flexDirection: "row", justifyContent: "center" },
        ]}
      >
        <TouchableOpacity
          onPress={() => openEditModal(item)}
          style={styles.editButton}
        >
          <PencilIcon size={20} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => deleteUser(item.id)}
          style={styles.deleteButton}
        >
          <TrashIcon size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>USUARIOS</Text>

      <View style={styles.header}>
        <Text style={[styles.headerText, { flex: 2 }]}>Nombre</Text>
        <Text style={[styles.headerText, { flex: 2 }]}>Rol</Text>
        <Text style={[styles.headerText, { flex: 2 }]}>Acción</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id || Math.random().toString()}
        renderItem={renderItem}
      />

      <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
        <Text style={styles.addButtonText}>AGREGAR USUARIO</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingUser ? "Editar Usuario" : "Agregar Usuario"}
            </Text>

            <TextInput
              placeholder="Nombre"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={role}
                onValueChange={(itemValue) => setRole(itemValue)}
                style={styles.picker}
                dropdownIconColor="#555"
              >
                <Picker.Item label="Admin" value="admin" />
                <Picker.Item label="Mesero" value="mesero" />
                <Picker.Item label="Cajero" value="cajero" />
              </Picker>
            </View>

            {!editingUser && (
              <TextInput
                placeholder="Correo"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
              />
            )}
            {editingUser && (
              <TextInput
                placeholder="Correo"
                value={email}
                editable={false}
                style={[styles.input, { backgroundColor: "#eee" }]}
              />
            )}

            <TextInput
              placeholder="Celular"
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
            />
            {!editingUser && (
              <TextInput
                placeholder="Contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF7043" }]}
                onPress={saveUser}
              >
                <Text style={styles.modalButtonText}>
                  {editingUser ? "Actualizar" : "Guardar"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#aaa" }]}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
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
    marginBottom: 10,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  headerText: {
    fontWeight: "bold",
    color: "#555",
  },
  row: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  cell: {
    textAlign: "center",
    alignSelf: "center",
  },
  editButton: {
    backgroundColor: "#FF9800",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  editButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#E53935",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  addButton: {
    backgroundColor: "#FF7043",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 30,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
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
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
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
  modalButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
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
