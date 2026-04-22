import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Platform, Image, ActivityIndicator } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    interpolate,
    Extrapolate
} from 'react-native-reanimated';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useToast } from "react-native-toast-notifications";
import { PlansService } from "../../shared/data/plans.service";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import { MotiView } from 'moti';

export default function MapSearchScreen() {
    const mapRef = useRef<MapView>(null);
    const translateY = useSharedValue(0);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isBooking, setIsBooking] = useState(false);
    const [showFullDetails, setShowFullDetails] = useState(false);

    // Draggable Info Toggle State
    const infoX = useSharedValue(wp(100) - 60);
    const infoY = useSharedValue(120);
    const infoContext = useSharedValue({ x: 0, y: 0 });

    const toast = useToast();
    const router = useRouter();
    const params = useLocalSearchParams<{ routeData?: string }>();

    const route = params.routeData ? JSON.parse(params.routeData) : null;

    const handleBookRoute = async () => {
        if (!route) return;
        setIsBooking(true);
        try {
            // Auto-fill missing fields to prevent API validation errors
            const from = route.from || route.from_code || "Departure Point";
            const to = route.to || route.to_code || "Arrival Port";
            const type = route.type || 'flight';

            // Get user's plans or create a default one
            const userPlans = await PlansService.getUserPlans();
            let targetPlanId = userPlans[0]?._id || userPlans[0]?.id;

            if (!targetPlanId) {
                const newPlan = await PlansService.createPlan({
                    title: `Trip to ${to}`,
                    destination: to,
                    startDate: new Date().toISOString(),
                    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    budget: 1000,
                    activities: [],
                    status: 'upcoming'
                });
                targetPlanId = newPlan._id || newPlan.id;
            }

            // Create the booking record with EXPLICIT root fields for backend validation
            await PlansService.createBooking(targetPlanId, {
                type: type,
                from: from,
                to: to,
                details: {
                    operator: route.operator || "Independent Carrier",
                    time: route.time || "Schedule TBD",
                    duration: route.duration || "Variable",
                    price: route.price || "Contact Support",
                },
                departureLocation: { name: from },
                arrivalLocation: { name: to },
                departureTime: new Date(),
                status: 'confirmed'
            });

            toast.show("Booking confirmed! 🚀", { type: "success" });
            router.push('/feature/(home)/bookings');
        } catch (err: any) {
            toast.show(err.message || "Failed to finalize booking", { type: "danger" });
        } finally {
            setIsBooking(false);
        }
    };

    const infoGesture = Gesture.Pan()
        .onStart(() => {
            infoContext.value = { x: infoX.value, y: infoY.value };
        })
        .onUpdate((event) => {
            infoX.value = infoContext.value.x + event.translationX;
            infoY.value = infoContext.value.y + event.translationY;
        });

    const infoStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: infoX.value },
            { translateY: infoY.value }
        ]
    }));

    const FULL_OPEN = 0;
    const HIDDEN_STATE = hp(65);

    useEffect(() => {
        if (route && mapRef.current) {
            setTimeout(() => {
                mapRef.current?.fitToCoordinates(route.path, {
                    edgePadding: { top: 100, right: 100, bottom: 400, left: 100 },
                    animated: true,
                });
            }, 500);
        }
    }, [route]);

    const fastSpring = {
        stiffness: 150,
        damping: 20,
        mass: 0.5
    };

    const toggleFullScreen = () => {
        if (isFullScreen) {
            translateY.value = withSpring(FULL_OPEN, fastSpring);
        } else {
            translateY.value = withSpring(HIDDEN_STATE, fastSpring);
        }
        setIsFullScreen(!isFullScreen);
    };

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const fadeOutStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            translateY.value,
            [0, HIDDEN_STATE * 0.5],
            [1, 0],
            Extrapolate.CLAMP
        );
        return { opacity, display: opacity === 0 ? 'none' : 'flex' };
    });

    if (!route) {
        return (
            <View className="flex-1 items-center justify-center bg-white">
                <Text>No route selected</Text>
                <TouchableOpacity onPress={() => router.back()} className="mt-4">
                    <Text className="text-blue-500">Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View className="flex-1 bg-[#F8FAFC]">
                <StatusBar barStyle="dark-content" />

                <MapView
                    ref={mapRef}
                    provider={PROVIDER_GOOGLE}
                    style={StyleSheet.absoluteFillObject}
                    initialRegion={{
                        latitude: route.coordinates.origin.latitude,
                        longitude: route.coordinates.origin.longitude,
                        latitudeDelta: 20,
                        longitudeDelta: 20,
                    }}
                    customMapStyle={mapStyle}
                >
                    <Polyline
                        coordinates={route.path}
                        strokeColor="#3B82F6"
                        strokeWidth={3}
                        lineDashPattern={[1]}
                        geodesic={true}
                    />

                    <Marker coordinate={route.coordinates.origin}>
                        <View className="bg-white p-2 rounded-full shadow-lg border-2 border-blue-500">
                            <Ionicons name="location" size={18} color="#3B82F6" />
                        </View>
                    </Marker>

                    <Marker coordinate={route.coordinates.destination}>
                        <View className="bg-white p-2 rounded-full shadow-lg border-2 border-emerald-500">
                            <Ionicons name="flag" size={18} color="#10B981" />
                        </View>
                    </Marker>
                </MapView>

                <View className="absolute top-14 left-6 right-6 flex-row justify-between">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="bg-white/95 p-3 rounded-2xl shadow-lg border border-slate-100">
                        <Ionicons name="arrow-back" size={20} color="#64748b" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={toggleFullScreen}
                        className="bg-white/95 p-3 rounded-2xl shadow-lg border border-slate-100"
                    >
                        <Ionicons
                            name={isFullScreen ? "contract" : "expand"}
                            size={20}
                            color="#64748b"
                        />
                    </TouchableOpacity>
                </View>

                {/* DRAGGABLE JOURNEY INTELLIGENCE (LIGHT THEME) */}
                <GestureDetector gesture={infoGesture}>
                    <Animated.View style={[infoStyle]} className="absolute z-50 items-end">
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => setShowFullDetails(!showFullDetails)}
                            className="bg-white p-3 rounded-2xl shadow-xl border border-slate-50"
                        >
                            <Ionicons name={showFullDetails ? "close" : "information"} size={18} color="#3B82F6" />
                        </TouchableOpacity>

                        {showFullDetails && (
                            <MotiView
                                from={{ opacity: 0, scale: 0.8, translateY: -10 }}
                                animate={{ opacity: 1, scale: 1, translateY: 0 }}
                                className="bg-white/95 p-4 rounded-3xl border border-slate-100 mt-2 w-64 shadow-2xl"
                            >
                                <View>
                                    <Text className="text-slate-400 font-[Outfit-Bold] text-[8px] uppercase tracking-widest mb-1">Origin Point</Text>
                                    <Text className="text-slate-900 font-[Outfit-Bold] text-xs">{route.from}</Text>
                                </View>

                                <View className="h-px bg-slate-50 w-full my-3" />

                                <View>
                                    <Text className="text-slate-400 font-[Outfit-Bold] text-[8px] uppercase tracking-widest mb-1">Destination</Text>
                                    <Text className="text-slate-900 font-[Outfit-Bold] text-xs">{route.to}</Text>
                                </View>

                                <View className="h-px bg-slate-50 w-full my-3" />

                                <View className="flex-row justify-between items-center">
                                    <View>
                                        <Text className="text-blue-600 font-[Outfit-Bold] text-[8px] uppercase tracking-tighter">{route.type} Voyage</Text>
                                        <Text className="text-slate-500 font-[Outfit-Medium] text-[9px]">{route.operator}</Text>
                                    </View>
                                    <Ionicons name="navigate" size={12} color="#3B82F6" />
                                </View>
                            </MotiView>
                        )}
                    </Animated.View>
                </GestureDetector>

            <Animated.View
                style={[animatedCardStyle, { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, elevation: 10 }]}
                className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[45px] pt-4"
            >
                <View className="w-12 h-1.5 bg-slate-100 rounded-full self-center mb-6" />

                <View className="px-8 flex-row justify-between items-center mb-4">
                    <View className="flex-row items-center">
                        <View className="w-10 h-10 bg-slate-50 rounded-xl items-center justify-center border border-slate-100">
                            {route.carrierLogo ? (
                                <Image source={{ uri: route.carrierLogo }} style={{ width: 24, height: 24 }} resizeMode="contain" />
                            ) : (
                                <MaterialCommunityIcons name={route.type === 'flight' ? "airplane" : "train"} size={20} color="#64748b" />
                            )}
                        </View>
                        <View className="ml-3">
                            <Text style={{ fontSize: wp(4) }} className="font-[Outfit-Bold] text-slate-800">{route.operator}</Text>
                            <Text className="text-slate-400 font-[Outfit-Medium]" style={{ fontSize: wp(2.8) }}>{route.duration} duration</Text>
                        </View>
                    </View>
                    <View className="bg-emerald-50 px-3 py-1 rounded-lg">
                        <Text style={{ fontSize: wp(2.5) }} className="text-emerald-600 font-[Outfit-Bold]">{route.reliability || "On Time"}</Text>
                    </View>
                </View>

                <Animated.View style={fadeOutStyle} className="px-8 overflow-hidden">
                    <View className="flex-row justify-between items-center my-6">
                        <View>
                            <Text style={{ fontSize: wp(5.5) }} className="font-[Outfit-Bold] text-slate-900">
                                {route.time?.split(' ➔ ')[0] ?? route.from ?? 'Origin'}
                            </Text>
                            <Text style={{ fontSize: wp(3.5) }} className="text-slate-400 font-[Outfit-Medium]">{route.from}</Text>
                        </View>
                        <View className="items-center flex-1">
                            <Ionicons name={route.type === 'flight' ? "airplane" : "train"} size={18} color="#CBD5E1" />
                            <Text style={{ fontSize: wp(2.2) }} className="text-slate-300 font-[Outfit-Medium] mt-1">{route.duration}</Text>
                        </View>
                        <View className="items-end">
                            <Text style={{ fontSize: wp(5.5) }} className="font-[Outfit-Bold] text-slate-900">
                                {route.time?.split(' ➔ ')[1] ?? route.to ?? 'Destination'}
                            </Text>
                            <Text style={{ fontSize: wp(3.5) }} className="text-slate-400 font-[Outfit-Medium]">{route.to}</Text>
                        </View>
                    </View>
                </Animated.View>

                <View className="px-8 pb-10">
                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={handleBookRoute}
                        disabled={isBooking}
                        className="bg-[#003580] py-4 rounded-3xl flex-row justify-center items-center mb-4 shadow-sm"
                    >
                        {isBooking ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Ionicons name="navigate-circle" size={20} color="white" />
                                <Text style={{ fontSize: wp(3.8) }} className="text-white font-[Outfit-Bold] ml-2">Book Route for {route.price}</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <Animated.View style={fadeOutStyle} className="flex-row gap-4">
                        <TouchableOpacity className="flex-1 bg-slate-50 py-4 rounded-2xl flex-row justify-center items-center border border-slate-100">
                            <Ionicons name="add-circle-outline" size={18} color="#64748b" />
                            <Text style={{ fontSize: wp(3.2) }} className="text-slate-500 font-[Outfit-Bold] ml-2">Add Stop</Text>
                        </TouchableOpacity>
                        <TouchableOpacity className="flex-1 bg-slate-50 py-4 rounded-2xl flex-row justify-center items-center border border-slate-100">
                            <Ionicons name="heart-outline" size={18} color="#F87171" />
                            <Text style={{ fontSize: wp(3.2) }} className="text-slate-500 font-[Outfit-Bold] ml-2">Save Route</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Animated.View>
        </View>
    </GestureHandlerRootView>
);
}

const mapStyle = [
    { "elementType": "geometry", "stylers": [{ "color": "#f1f5f9" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#64748b" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#cbd5e1" }] },
    { "featureType": "poi", "elementType": "labels.text", "stylers": [{ "visibility": "on" }] },
    { "featureType": "road", "stylers": [{ "visibility": "simplified" }, { "color": "#e2e8f0" }] }
];
