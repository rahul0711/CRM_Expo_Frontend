import "@/global.css";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, Image, StatusBar, Text, View } from "react-native";

const { width } = Dimensions.get("window");

export default function Index() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Animation values
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(30)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleTranslateY = useRef(new Animated.Value(20)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence of animations
    Animated.sequence([
      // Logo appears with scale and fade
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // Glow effect
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      // Title slides up
      Animated.parallel([
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      // Subtitle slides up
      Animated.parallel([
        Animated.timing(subtitleTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      // Progress bar appears and fills
      Animated.parallel([
        Animated.timing(progressOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(progressWidth, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
      ]),
    ]).start();

    // Navigate after animation
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace("/(root)/(tabs)");
        return;
      }
      router.replace("/sign-in");
    }, 2800);

    return () => clearTimeout(timer);
  }, [isAuthenticated, router]);

  const progressWidthInterpolated = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "70%"],
  });

  return (
    <View className="flex-1 bg-[#0A2647]">
      <StatusBar barStyle="light-content" backgroundColor="#0A2647" />
      
      {/* Animated background waves */}
      <View className="absolute top-0 left-0 w-full h-full overflow-hidden">
        {/* Top left curved lines */}
        <View className="absolute -top-20 -left-20 w-64 h-64 border-l border-white/5 rounded-full" />
        <View className="absolute -top-16 -left-16 w-56 h-56 border-l border-white/5 rounded-full" />
        <View className="absolute -top-12 -left-12 w-48 h-48 border-l border-white/5 rounded-full" />
        <View className="absolute -top-8 -left-8 w-40 h-40 border-l border-white/5 rounded-full" />
        
        {/* Decorative stars/dots */}
        <View className="absolute top-24 right-16 w-1.5 h-1.5 bg-white/30 rounded-full" />
        <View className="absolute top-48 left-12 w-1 h-1 bg-white/20 rounded-full" />
        <View className="absolute top-96 right-24 w-1.5 h-1.5 bg-white/25 rounded-full" />
        <View className="absolute bottom-64 left-20 w-1 h-1 bg-white/30 rounded-full" />
        <View className="absolute bottom-96 right-32 w-1 h-1 bg-white/20 rounded-full" />
      </View>

      {/* Main content */}
      <View className="flex-1 items-center justify-center px-6">
        {/* Logo container with glow */}
        <View className="items-center mb-8">
          {/* Outer glow rings */}
          <Animated.View
            style={{ opacity: glowOpacity }}
            className="absolute w-48 h-48 rounded-full bg-white/5"
          />
          <Animated.View
            style={{ opacity: glowOpacity }}
            className="absolute w-40 h-40 rounded-full bg-white/5"
          />
          
          {/* Logo */}
          <Animated.View
            style={{
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
            }}
            className="w-32 h-32 items-center justify-center rounded-3xl bg-white shadow-2xl"
          >
            <Image
              source={require("@/assets/images/scriptindia.jpg")}
              className="w-24 h-24"
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* Title */}
        <Animated.View
          style={{
            transform: [{ translateY: titleTranslateY }],
            opacity: titleOpacity,
          }}
        >
          <Text className="text-4xl font-bold text-white text-center tracking-wide">
            Script CRM
          </Text>
        </Animated.View>

        {/* Subtitle */}
        <Animated.View
          style={{
            transform: [{ translateY: subtitleTranslateY }],
            opacity: subtitleOpacity,
          }}
          className="mt-3"
        >
          <Text className="text-base text-white/70 text-center">
            Loading your workspace...
          </Text>
        </Animated.View>

        {/* Progress bar */}
        <Animated.View
          style={{ opacity: progressOpacity }}
          className="mt-12 w-64 h-1.5 bg-white/10 rounded-full overflow-hidden"
        >
          <Animated.View
            style={{
              width: progressWidthInterpolated,
            }}
            className="h-full bg-white rounded-full"
          />
        </Animated.View>
      </View>
    </View>
  );
}