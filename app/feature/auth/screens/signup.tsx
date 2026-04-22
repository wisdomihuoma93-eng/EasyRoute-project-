import React, { useState } from "react";
import {
    Text,
    View,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Platform,
} from "react-native";
import {
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useToast } from "react-native-toast-notifications";
import { useAuth } from "../../shared/data/AuthContext";
import { useRouter } from "expo-router";

export default function SignupScreen() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [pin, setPin] = useState("");
    const [step, setStep] = useState(1);
    
    const toast = useToast();
    const { register, isLoading } = useAuth();
    const router = useRouter();

    const handleNextStep = () => {
        if (!name || !email) {
            toast.show("Please provide both name and email", { type: "danger" });
            return;
        }
        if (!email.includes("@")) {
            toast.show("Please enter a valid email address", { type: "danger" });
            return;
        }
        setStep(2);
    };

    const handleSignup = async () => {
        if (!pin || pin.length < 6) {
            toast.show("Please set a 6-digit PIN", { type: "danger" });
            return;
        }
        
        try {
            await register(name, email, pin);
            router.replace("/feature/home");
            toast.show("Account created successfully", { type: "success" });
        } catch (err: any) {
            toast.show(err.message || "Registration failed", { type: "danger" });
        }
    };

    const fadeInUp = (delay: number) => ({
        from: { opacity: 0, translateY: 20 },
        animate: { opacity: 1, translateY: 0 },
        transition: { type: 'timing', duration: 800, delay } as const,
    });

    return (
        <KeyboardAwareScrollView
            style={{ flex: 1, backgroundColor: 'white' }}
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            enableOnAndroid={true}
            extraScrollHeight={20}
        >
            <StatusBar barStyle="dark-content" />
            
            <View className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-20 -mt-20 opacity-50" />

            <View className="px-6 pt-24 pb-12">
                {step === 1 ? (
                    <>
                        <MotiView {...fadeInUp(100)}>
                            <Text style={{ fontSize: wp(8) }} className="font-[Outfit-Bold] text-slate-900">
                                Join the{"\n"}
                                <Text className="text-[#003580]">Community</Text>
                            </Text>
                            <Text style={{ fontSize: wp(4) }} className="font-[Outfit-Medium] text-slate-500 mt-2">
                                Start your journey with a few simple steps.
                            </Text>
                        </MotiView>

                        <View className="mt-12 space-y-6">
                            <MotiView {...fadeInUp(200)}>
                                <View className="flex-row items-center border border-slate-100 bg-slate-50 rounded-2xl p-4">
                                    <Ionicons name="person-outline" size={20} color="#64748B" />
                                    <TextInput
                                        className="flex-1 ml-3 font-[Outfit-Medium] text-slate-900"
                                        placeholder="Full Name"
                                        value={name}
                                        onChangeText={setName}
                                        placeholderTextColor="#94A3B8"
                                    />
                                </View>
                            </MotiView>

                            <MotiView {...fadeInUp(300)} className="mt-4">
                                <View className="flex-row items-center border border-slate-100 bg-slate-50 rounded-2xl p-4">
                                    <Ionicons name="mail-outline" size={20} color="#64748B" />
                                    <TextInput
                                        className="flex-1 ml-3 font-[Outfit-Medium] text-slate-900"
                                        placeholder="Email Address"
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                        value={email}
                                        onChangeText={setEmail}
                                        placeholderTextColor="#94A3B8"
                                    />
                                </View>
                            </MotiView>

                            <MotiView {...fadeInUp(400)} className="mt-12">
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={handleNextStep}
                                    className="bg-[#003580] py-5 rounded-2xl flex-row justify-center items-center shadow-lg shadow-blue-200"
                                >
                                    <Ionicons name="arrow-forward" size={20} color="white" className="mr-2" />
                                    <Text className="text-white font-[Outfit-Bold] text-lg ml-2">
                                        Continue
                                    </Text>
                                </TouchableOpacity>
                            </MotiView>
                        </View>

                        <MotiView {...fadeInUp(500)} className="mt-8">
                            <TouchableOpacity onPress={() => router.replace("/feature/auth/screens/login")}>
                                <Text className="text-center font-[Outfit-Medium] text-slate-500">
                                    Already have an account? <Text className="text-[#003580] font-[Outfit-Bold]">Log In</Text>
                                </Text>
                            </TouchableOpacity>
                        </MotiView>
                    </>
                ) : (
                    <>
                        <MotiView {...fadeInUp(100)}>
                            <Text style={{ fontSize: wp(8) }} className="font-[Outfit-Bold] text-slate-900">
                                Set Your{"\n"}
                                <Text className="text-[#003580]">Security PIN</Text>
                            </Text>
                            <Text style={{ fontSize: wp(4) }} className="font-[Outfit-Medium] text-slate-500 mt-2 leading-6">
                                Create a 6-digit PIN to secure your account and for future logins.
                            </Text>
                        </MotiView>

                        <View className="mt-12 space-y-6">
                            <MotiView {...fadeInUp(200)}>
                                <View className="flex-row items-center border border-slate-100 bg-slate-50 rounded-2xl p-4">
                                    <Ionicons name="lock-closed-outline" size={20} color="#64748B" />
                                    <TextInput
                                        className="flex-1 ml-3 font-[Outfit-Medium] text-slate-900"
                                        placeholder="6-digit PIN"
                                        keyboardType="number-pad"
                                        secureTextEntry={true}
                                        maxLength={6}
                                        value={pin}
                                        onChangeText={setPin}
                                        placeholderTextColor="#94A3B8"
                                    />
                                </View>
                            </MotiView>

                            <MotiView {...fadeInUp(300)} className="mt-8">
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={handleSignup}
                                    disabled={isLoading}
                                    className="bg-[#003580] py-5 rounded-2xl flex-row justify-center items-center shadow-lg shadow-blue-200"
                                >
                                    <Text className="text-white font-[Outfit-Bold] text-lg ml-2">
                                        {isLoading ? "Creating Account..." : "Finalize Signup"}
                                    </Text>
                                </TouchableOpacity>
                            </MotiView>

                            <MotiView {...fadeInUp(400)} className="mt-6">
                                <TouchableOpacity onPress={() => setStep(1)}>
                                    <Text className="text-center font-[Outfit-Medium] text-slate-500 underline">
                                        Back to Details
                                    </Text>
                                </TouchableOpacity>
                            </MotiView>
                        </View>
                    </>
                )}
            </View>
        </KeyboardAwareScrollView>
    );
}