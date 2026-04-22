import React, { useState, useEffect, useMemo } from "react";
import {
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Switch,
    StatusBar,
    ActivityIndicator,
    Image
} from "react-native";
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { MotiView, AnimatePresence, MotiText } from "moti";
import PlanHeader from "../shared/components/headers/PlanHeader";
import { PlansService } from "../shared/data/plans.service";
import { useAuth } from "../shared/data/AuthContext";
import { useRouter } from "expo-router";
import { useLocation } from "../shared/hooks/useLocation";
import LocationSelectionModal from "../shared/components/modals/LocationModal";
import { DatePickerModal, TravellerModal, TransportModal, TimePickerModal, TravelClassModal } from "../shared/components/modals/SelectionModals";

import { useToast } from "react-native-toast-notifications";

export default function PlanScreen() {
    const [budget, setBudget] = useState(1200);
    const [priority, setPriority] = useState("Fastest");
    const [ecoFriendly, setEcoFriendly] = useState(false);
    const [accommodation, setAccommodation] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [genStep, setGenStep] = useState(0);
    
    // Origin & Destination State
    const [origin, setOrigin] = useState("London, UK");
    const [destination, setDestination] = useState("");
    
    // Detailed Planning State
    const [departureDate, setDepartureDate] = useState("Dec 15, 2025");
    const [rawDepartureDate, setRawDepartureDate] = useState(new Date().toISOString().split('T')[0]);
    const [returnDate, setReturnDate] = useState<string | null>(null);
    const [rawReturnDate, setRawReturnDate] = useState<string | null>(null);
    const [departureTime, setDepartureTime] = useState("10:00 AM");
    const [travelClass, setTravelClass] = useState("Economy");
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [transportMode, setTransportMode] = useState("Flight");


    
    // Modal Visibility
    const [showOriginModal, setShowOriginModal] = useState(false);
    const [showDestModal, setShowDestModal] = useState(false);
    const [showDateModal, setShowDateModal] = useState(false);
    const [showTimeModal, setShowTimeModal] = useState(false);
    const [showClassModal, setShowClassModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [showTravellerModal, setShowTravellerModal] = useState(false);
    const [showTransportModal, setShowTransportModal] = useState(false);



    const { user } = useAuth();
    const router = useRouter();
    const toast = useToast();
    const { location, isLoading: isLocating, getLocation } = useLocation();

    const handleDetectLocation = async () => {
        await getLocation();
    };

    // Effect to update origin when location is detected
    useEffect(() => {
        if (location?.address) {
            setOrigin(`${location.address}`);
            toast.show("Location detected!", { type: "success" });
        }
    }, [location]);

    const handleGeneratePlan = async () => {
        if (!destination) {
            toast.show("Please select a destination", { type: "warning" });
            return;
        }

        setIsGenerating(true);
        setGenStep(1);

        try {
            // Steps for "AI Generation" effect
            const steps = [
                "Scanning Global Routes...",
                "Optimizing for Budget...",
                "Crafting Custom Itinerary...",
                "Finalizing Your Journey..."
            ];

            for (let i = 0; i < steps.length; i++) {
                setGenStep(i + 1);
                // Pause for dramatic effect
                await new Promise(resolve => setTimeout(resolve, 1000));
            }

            const planData = {
                title: `${destination} Adventure`,
                destination,
                startDate: new Date(rawDepartureDate).toISOString(),
                endDate: rawReturnDate ? new Date(rawReturnDate).toISOString() : new Date(new Date(rawDepartureDate).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                budget: budget,
                activities: [],
                status: 'upcoming' as const,
                details: {
                    travellers: { adults, children },
                    transport: transportMode,
                    travelClass,
                    departureDate,
                    departureTime,
                    returnDate
                }
            };



            await PlansService.createPlan(planData);
            setIsGenerating(false);
            router.push("/feature/(home)/bookings");
        } catch (error) {
            toast.show("Plan creation failed", { type: "danger" });
            setIsGenerating(false);
        }
    };

    // Animation Variants from your Home style
    const fadeInUp = (delay: number) => ({
        from: { opacity: 0, translateY: 20 },
        animate: { opacity: 1, translateY: 0 },
        transition: { type: 'timing', duration: 800, delay } as const,
    });

    return (
        <View className="flex-1 bg-[#F8FAFC]">
            <StatusBar barStyle="dark-content" backgroundColor="transparent" />

            <View className="px-4">
                <PlanHeader />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: hp(12), paddingHorizontal: wp(4) }}
            >

                {/* Locations Card */}
                <MotiView
                    {...fadeInUp(200)}
                    className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm shadow-slate-200 mb-4"
                >
                    <TouchableOpacity 
                        onPress={() => setShowOriginModal(true)}
                        className="mb-4"
                    >
                        <Text className="text-[12px] font-[Outfit-Medium] text-slate-400 mb-1">From</Text>
                        <View className="flex-row items-center border-b border-slate-50 pb-3">
                            <Ionicons name="location" size={wp(5)} color="#003580" />
                            <Text className={`flex-1 ml-3 font-[Outfit-Bold] ${origin ? 'text-slate-900' : 'text-slate-300'}`}>
                                {origin || "Detecting location..."}
                            </Text>
                            {isLocating ? (
                                <ActivityIndicator size="small" color="#003580" />
                            ) : (
                                <Ionicons name="navigate-circle-outline" size={wp(6)} color="#003580" />
                            )}
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        onPress={() => setShowDestModal(true)}
                    >
                        <Text className="text-[12px] font-[Outfit-Medium] text-slate-400 mb-1">To</Text>
                        <View className="flex-row items-center pb-2">
                            <Ionicons name="airplane" size={wp(5)} color="#EF4444" />
                            <Text className={`flex-1 ml-3 font-[Outfit-Bold] ${destination ? 'text-slate-900' : 'text-slate-300'}`}>
                                {destination || "Enter destination"}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </MotiView>

                {/* Date & Time Section */}
                <MotiView {...fadeInUp(300)} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-4">
                    <TouchableOpacity onPress={() => setShowDateModal(true)}>
                        <Text className="text-[12px] font-[Outfit-Medium] text-slate-400 mb-1">Departure Date</Text>
                        <View className="flex-row items-center border-b border-slate-100 pb-2 mb-4">
                            <Ionicons name="calendar" size={wp(5)} color="#003580" />
                            <Text className="ml-3 font-[Outfit-Bold] text-slate-900">{departureDate}</Text>
                        </View>
                    </TouchableOpacity>

                    <View className="flex-row items-center justify-between">
                        <TouchableOpacity 
                            onPress={() => setShowTimeModal(true)}
                            className="flex-1"
                        >
                            <Text className="text-[12px] font-[Outfit-Medium] text-slate-400 mb-1">Departure Time</Text>
                            <View className="flex-row items-center border border-slate-100 rounded-xl p-3">
                                <Ionicons name="time-outline" size={wp(5)} color="#003580" />
                                <Text className="ml-2 font-[Outfit-Bold] text-slate-900">{departureTime}</Text>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            onPress={() => setShowReturnModal(true)}
                            className={`flex-1 flex-row items-center p-3 rounded-xl ml-3 mt-4 border ${returnDate ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100'}`}
                        >
                            <Ionicons name={returnDate ? "calendar" : "add"} size={wp(5)} color="#003580" />
                            <View className="ml-2">
                                <Text className="text-[10px] font-[Outfit-Medium] text-slate-400 uppercase">{returnDate ? "Return" : "Add Return"}</Text>
                                <Text className="font-[Outfit-Bold] text-[#003580] text-[12px]">{returnDate || "Optional"}</Text>
                            </View>
                        </TouchableOpacity>
                    </View>


                </MotiView>

                {/* Travellers & Class */}
                <View className="flex-row items-center mb-6">
                    <MotiView {...fadeInUp(400)} className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mr-2">
                        <TouchableOpacity onPress={() => setShowTravellerModal(true)}>
                            <Text className="text-[12px] font-[Outfit-Medium] text-slate-400 mb-1">Travellers</Text>
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center">
                                    <Ionicons name="person-outline" size={wp(4)} color="#003580" />
                                    <Text className="ml-2 font-[Outfit-Bold] text-slate-900 text-sm">
                                        {adults + children} Guest{adults + children > 1 ? 's' : ''}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-down" size={wp(3)} color="#CBD5E1" />
                            </View>
                        </TouchableOpacity>
                    </MotiView>

                    <MotiView {...fadeInUp(450)} className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm ml-2">
                        <TouchableOpacity onPress={() => setShowClassModal(true)}>
                            <Text className="text-[12px] font-[Outfit-Medium] text-slate-400 mb-1">Class</Text>
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center">
                                    <MaterialCommunityIcons name="seat-recline-extra" size={wp(4)} color="#003580" />
                                    <Text className="ml-2 font-[Outfit-Bold] text-slate-900 text-sm">
                                        {travelClass}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-down" size={wp(3)} color="#CBD5E1" />
                            </View>
                        </TouchableOpacity>
                    </MotiView>
                </View>


                {/* Transport Mode */}
                <MotiView {...fadeInUp(500)} className="mb-6">
                    <Text className="font-[Outfit-Bold] text-slate-900 mb-3 text-lg">Transport Mode</Text>
                    <View className="flex-row justify-between">
                        {['Flight', 'Train', 'Bus', 'Car'].map((mode) => (
                            <TouchableOpacity
                                key={mode}
                                onPress={() => setTransportMode(mode)}
                                className={`flex-row items-center px-3 py-2 rounded-xl border ${transportMode === mode ? 'bg-[#003580] border-[#003580]' : 'bg-white border-slate-100'}`}
                            >
                                <FontAwesome5
                                    name={mode === 'Car' ? 'car' : mode.toLowerCase()}
                                    size={14}
                                    color={transportMode === mode ? 'white' : '#003580'}
                                />
                                <Text className={`ml-2 font-[Outfit-Medium] ${transportMode === mode ? 'text-white' : 'text-slate-600'}`}>
                                    {mode}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </MotiView>

                {/* Budget Slider */}
                <MotiView {...fadeInUp(600)} className="mb-6">
                    <Text className="font-[Outfit-Bold] text-slate-900 text-lg">Budget Range <Text className="text-slate-400 font-[Outfit-Medium] text-sm">(per person)</Text></Text>
                    <Slider
                        style={{ width: '100%', height: 40 }}
                        minimumValue={300}
                        maximumValue={2000}
                        value={budget}
                        onValueChange={setBudget}
                        minimumTrackTintColor="#003580"
                        maximumTrackTintColor="#E2E8F0"
                        thumbTintColor="#003580"
                    />
                    <View className="flex-row justify-between px-1">
                        <Text className="text-slate-400 font-[Outfit-Medium]">£300</Text>
                        <Text className="text-[#003580] font-[Outfit-Bold]">£{budget}</Text>
                        <Text className="text-slate-400 font-[Outfit-Medium]">£2,000+</Text>
                    </View>
                </MotiView>

                {/* Trip Priority */}
                <MotiView {...fadeInUp(700)} className="mb-6">
                    <Text className="font-[Outfit-Bold] text-slate-900 mb-3 text-lg">Trip Priority</Text>
                    <View className="flex-row flex-wrap gap-2">
                        {['Cheapest', 'Fastest', 'Comfort'].map((p) => (
                            <TouchableOpacity
                                key={p}
                                onPress={() => setPriority(p)}
                                className={`flex-row items-center px-4 py-2 rounded-xl border ${priority === p ? 'bg-[#003580] border-[#003580]' : 'bg-slate-50 border-slate-100'}`}
                            >
                                <Text className={`font-[Outfit-Bold] ${priority === p ? 'text-white' : 'text-slate-600'}`}>{p}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <TouchableOpacity
                        onPress={() => setEcoFriendly(!ecoFriendly)}
                        className={`flex-row items-center mt-3 self-start px-3 py-1.5 rounded-lg border ${ecoFriendly ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-100'}`}
                    >
                        <View className={`w-4 h-4 rounded border mr-2 items-center justify-center ${ecoFriendly ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>
                            {ecoFriendly && <Ionicons name="checkmark" size={10} color="white" />}
                        </View>
                        <Text className="text-slate-600 font-[Outfit-Medium]">🌱 Eco-friendly</Text>
                    </TouchableOpacity>
                </MotiView>

                {/* Accommodation Toggle */}
                <MotiView {...fadeInUp(800)} className="flex-row justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-4">
                    <Text className="font-[Outfit-Bold] text-slate-900 text-base">Accommodation needed?</Text>
                    <Switch
                        value={accommodation}
                        onValueChange={setAccommodation}
                        trackColor={{ false: "#CBD5E1", true: "#003580" }}
                    />
                </MotiView>
            </ScrollView>

            {/* Bottom Button */}
            <View className="absolute bottom-6 left-0 right-0 px-4">
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleGeneratePlan}
                    disabled={isGenerating}
                    className="bg-[#003580] py-4 rounded-2xl flex-row justify-center items-center shadow-lg shadow-blue-900"
                >
                    {isGenerating ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <>
                            <Text className="text-white font-[Outfit-Bold] text-lg mr-2">✨ Generate Journey Plan</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Generation Overlay */}
            <AnimatePresence>
                {isGenerating && (
                    <MotiView
                        from={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/90 items-center justify-center z-50 p-10"
                    >
                        <MotiView
                            from={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', duration: 1000 }}
                            className="bg-white p-8 rounded-[40px] items-center shadow-2xl shadow-slate-300 border border-slate-50"
                        >
                            <MotiView
                                animate={{ rotate: '360deg' }}
                                transition={{ repeat: Infinity, duration: 2000, type: 'timing' }}
                            >
                                <Ionicons name="sparkles" size={wp(15)} color="#003580" />
                            </MotiView>
                            <Text style={{ fontSize: wp(6) }} className="font-[Outfit-Bold] text-slate-900 mt-6 text-center">
                                {genStep === 1 ? "Scanning Global Routes..." :
                                 genStep === 2 ? "Optimizing for Budget..." :
                                 genStep === 3 ? "Crafting Custom Itinerary..." :
                                 "Finalizing Your Journey..."}
                            </Text>
                            <Text className="font-[Outfit-Medium] text-slate-400 mt-2 text-center text-sm">
                                Our AI is analyzing thousands of routes to find your perfect escape.
                            </Text>
                        </MotiView>
                    </MotiView>
                )}
            </AnimatePresence>

            {/* Modals */}
            <LocationSelectionModal 
                visible={showOriginModal}
                onClose={() => setShowOriginModal(false)}
                onSelect={(val) => setOrigin(val)}
                title="Select Starting Point"
                onDetectLocation={handleDetectLocation}
                isDetecting={isLocating}
            />

            <LocationSelectionModal 
                visible={showDestModal}
                onClose={() => setShowDestModal(false)}
                onSelect={(val) => setDestination(val)}
                title="Select Destination"
            />

            <DatePickerModal
                visible={showDateModal}
                onClose={() => setShowDateModal(false)}
                onSelect={(formatted, raw) => {
                    setDepartureDate(formatted);
                    setRawDepartureDate(raw);
                }}
            />
            <DatePickerModal
                visible={showReturnModal}
                onClose={() => setShowReturnModal(false)}
                onSelect={(formatted, raw) => {
                    setReturnDate(formatted);
                    setRawReturnDate(raw);
                }}
            />

            <TimePickerModal 
                visible={showTimeModal}
                onClose={() => setShowTimeModal(false)}
                onSelect={(val) => setDepartureTime(val)}
            />

            <TravelClassModal 
                visible={showClassModal}
                onClose={() => setShowClassModal(false)}
                currentClass={travelClass}
                onSelect={(val) => setTravelClass(val)}
            />



            <TravellerModal 
                visible={showTravellerModal}
                onClose={() => setShowTravellerModal(false)}
                adults={adults}
                children={children}
                onUpdate={(type, val) => type === 'adults' ? setAdults(val) : setChildren(val)}
            />

            <TransportModal 
                visible={showTransportModal}
                onClose={() => setShowTransportModal(false)}
                currentMode={transportMode}
                onSelect={(val) => setTransportMode(val)}
            />
        </View>
    );
}