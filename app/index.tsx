import axios from "axios";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";

const GOOGLE_API_KEY = ""

const RAPIDAPI_KEY = "";
const RAPIDAPI_HOST =
  "daily-petrol-diesel-lpg-cng-fuel-prices-in-india.p.rapidapi.com";

type PlaceType = "gas_station" | "hospital" | "toilet";

type PlaceItem = {
  place_id: string;
  name: string;
  lat: number;
  lng: number;
};

export default function MapScreen() {
  const origin = useMemo(
    () => ({ latitude: 28.6139, longitude: 77.209 }), // Delhi
    []
  );
  const destination = useMemo(
    () => ({ latitude: 28.4595, longitude: 77.0266 }), // Gurugram
    []
  );

  const [activeFilter, setActiveFilter] = useState<PlaceType>("gas_station");
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [distance, setDistance] = useState<string>("");
  const [duration, setDuration] = useState<string>("");

  const [petrolPrice, setPetrolPrice] = useState<string>("");

  const fetchPlaces = async (type: PlaceType) => {
    try {
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json`;

      const midLat = (origin.latitude + destination.latitude) / 2;
      const midLng = (origin.longitude + destination.longitude) / 2;

      const res = await axios.get(url, {
        params: {
          key: GOOGLE_API_KEY,
          location: `${midLat},${midLng}`,
          radius: 5000,
          type,
        },
      });

      const formatted: PlaceItem[] = res.data.results.map((p: any) => ({
        place_id: p.place_id,
        name: p.name,
        lat: p.geometry.location.lat,
        lng: p.geometry.location.lng,
      }));

      setPlaces(formatted);
    } catch (err) {
      console.log("Places error:", err);
    }
  };

  const fetchPetrolPrice = async () => {
    try {
      const url = `https://${RAPIDAPI_HOST}/v1/fuel-prices/today/india/uttar-pradesh/cities`;

      const res = await axios.get(url, {
        headers: {
          "x-rapidapi-key": RAPIDAPI_KEY,
          "x-rapidapi-host": RAPIDAPI_HOST,
        },
      });

     
      const first = res.data?.data?.[0];
      if (first?.petrol) setPetrolPrice(`₹${first.petrol}/L`);
    } catch (err) {
      console.log("Petrol API error:", err);
    }
  };

  useEffect(() => {
    fetchPlaces(activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    fetchPetrolPrice();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.filters}>
        <Pressable
          style={[styles.filterBtn, activeFilter === "gas_station" && styles.active]}
          onPress={() => setActiveFilter("gas_station")}
        >
          <Text style={styles.filterText}>Petrol Pump</Text>
        </Pressable>

        <Pressable
          style={[styles.filterBtn, activeFilter === "hospital" && styles.active]}
          onPress={() => setActiveFilter("hospital")}
        >
          <Text style={styles.filterText}>Hospital</Text>
        </Pressable>

        <Pressable
          style={[styles.filterBtn, activeFilter === "toilet" && styles.active]}
          onPress={() => setActiveFilter("toilet")}
        >
          <Text style={styles.filterText}>Public Toilet</Text>
        </Pressable>
      </View>

      <View style={styles.infoBar}>
        <Text style={styles.infoText}>Distance: {distance || "-"}</Text>
        <Text style={styles.infoText}>Duration: {duration || "-"}</Text>
      </View>

      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: origin.latitude,
          longitude: origin.longitude,
          latitudeDelta: 0.2,
          longitudeDelta: 0.2,
        }}
      >
        <Marker coordinate={origin} title="Location 1" />
        <Marker coordinate={destination} title="Location 2" />

        <MapViewDirections
          origin={origin}
          destination={destination}
          apikey={GOOGLE_API_KEY}
          strokeWidth={4}
          onReady={(result) => {
            setDistance(`${result.distance.toFixed(1)} km`);
            setDuration(`${Math.round(result.duration)} mins`);
          }}
        />

        {places.map((p) => (
          <Marker
            key={p.place_id}
            coordinate={{ latitude: p.lat, longitude: p.lng }}
            title={p.name}
            description={
              activeFilter === "gas_station"
                ? `Petrol Price: ${petrolPrice || "N/A"}`
                : undefined
            }
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    position: "absolute",
    top: 50,
    zIndex: 10,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 10,
  },
  filterBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  active: {
    backgroundColor: "rgba(39,149,245,0.9)",
  },
  filterText: { color: "white", fontWeight: "600" },
  infoBar: {
    position: "absolute",
    top: 110,
    zIndex: 10,
    width: "94%",
    alignSelf: "center",
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.9)",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  infoText: { fontWeight: "600" },
});
