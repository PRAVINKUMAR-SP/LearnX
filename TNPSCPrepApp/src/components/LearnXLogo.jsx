import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect, Circle, Line, G } from 'react-native-svg';

export const LearnXLogo = ({
  size = 120,
  showWordmark = true,
  wordmarkSize,
  dark = false,
}) => {
  const navy = dark ? '#F7F1EB' : '#1E293B';
  const orange = '#F18E38';
  const textSz = wordmarkSize || Math.round(size * 0.28);

  return (
    <View style={styles.wrap}>
      <Svg width={size} height={Math.round(size * 0.88)} viewBox="0 0 180 158">
        {/* Monitor outer left & right brackets/frame */}
        <Path
          d="M36 28 H22 Q12 28 12 38 V104 Q12 114 22 114 H158 Q168 114 168 104 V38 Q168 28 158 28 H144"
          stroke={navy}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Monitor stand */}
        <Path
          d="M78 114 L74 134 H106 L102 114 Z"
          fill={navy}
        />
        <Rect x="54" y="132" width="72" height="10" rx="5" fill={navy} />

        {/* Outer open book pages (dark navy) */}
        <Path
          d="M28 24 V86 Q60 80 90 102 Q120 80 152 86 V24"
          stroke={navy}
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M38 18 V78 Q65 74 90 96 Q115 74 142 78 V18"
          stroke={navy}
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />

        {/* Inner glowing orange open book */}
        <Path
          d="M46 10 Q69 12 90 30 V92 Q69 72 46 72 Z"
          fill={orange}
        />
        <Path
          d="M134 10 Q111 12 90 30 V92 Q111 72 134 72 Z"
          fill={orange}
        />
        {/* Small orange bottom page split accent */}
        <Path d="M88 30 H92 V92 H88 Z" fill={orange} />

        {/* White glowing lightbulb centered inside orange pages */}
        <G transform="translate(90, 52)">
          {/* Radiating rays */}
          <Line x1="0" y1="-26" x2="0" y2="-20" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <Line x1="-22" y1="-12" x2="-17" y2="-9" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <Line x1="22" y1="-12" x2="17" y2="-9" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <Line x1="-24" y1="2" x2="-18" y2="2" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <Line x1="24" y1="2" x2="18" y2="2" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <Line x1="-18" y1="15" x2="-13" y2="12" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <Line x1="18" y1="15" x2="13" y2="12" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />

          {/* Bulb glass */}
          <Path
            d="M0 -16 C-9.5 -16 -15 -9 -15 -1 C-15 5 -11 9.5 -8.5 13.5 C-7.2 15.6 -6.5 18 -6.5 20 H6.5 C6.5 18 7.2 15.6 8.5 13.5 C11 9.5 15 5 15 -1 C15 -9 9.5 -16 0 -16 Z"
            fill="#FFFFFF"
          />
          {/* Orange inner filament */}
          <Path
            d="M-6 -2 L-3 6 L0 0 L3 6 L6 -2"
            stroke={orange}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Line x1="-5" y1="15.5" x2="5" y2="15.5" stroke={orange} strokeWidth="2" strokeLinecap="round" />
          <Line x1="-4.5" y1="19" x2="4.5" y2="19" stroke={orange} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="0" cy="22.5" r="2.2" fill="#FFFFFF" />
        </G>
      </Svg>

      {showWordmark && (
        <Text
          style={[
            styles.wordmark,
            {
              color: navy,
              fontSize: textSz,
              letterSpacing: Math.round(textSz * 0.08),
              marginTop: Math.round(size * 0.02),
            },
          ]}>
          LEARN
          <Text style={{ color: orange }}>X</Text>
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontWeight: '900',
  },
});
