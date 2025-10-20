import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import DashboardScreen from "../screens/DashboardScreen";
import MenusScreen from "../screens/MenusScreen";
import MesasScreen from "../screens/MesasScreen";
import UsuariosScreen from "../screens/UsuariosScreen";
import PedidosScreen from "../screens/PedidosScreen";
import QRScreen from "../screens/QRScreen";
import MenuClienteScreen from "../screens/MenuClienteScreen";
import LoginScreen from "../screens/LoginScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerShown: false,
          tabBarStyle: { display: "none" },
        }}
      />
      <Tab.Screen name="Login" component={LoginScreen} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Menus" component={MenusScreen} />
      <Tab.Screen name="Pedidos" component={PedidosScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
     <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Mesas" component={MesasScreen} />
      <Stack.Screen name="Usuarios" component={UsuariosScreen} />
      <Stack.Screen name="QR" component={QRScreen} />
      <Stack.Screen name="Pedidos" component={PedidosScreen} />
      <Stack.Screen name="MenuCliente" component={MenuClienteScreen} />
    </Stack.Navigator>
  );
}
