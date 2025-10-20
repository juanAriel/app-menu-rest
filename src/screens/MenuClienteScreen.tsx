import React from "react";
import { View, Text, FlatList } from "react-native";

const items = [
  { id: "1", name: "Cheeseburger", price: 7 },
  { id: "2", name: "Margherita", price: 9 },
];

export default function MenuClienteScreen() {
  return (
    <View className="flex-1 p-6 bg-secondary">
      <Text className="text-xl font-bold text-accent mb-4">Menú</Text>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View className="bg-white p-4 rounded-xl mb-3">
            <Text className="font-semibold">{item.name}</Text>
            <Text>${item.price}</Text>
          </View>
        )}
      />
    </View>
  );
}
