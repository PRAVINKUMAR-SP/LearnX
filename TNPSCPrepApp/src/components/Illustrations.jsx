import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  Path,
  Rect,
  G,
  Line,
} from 'react-native-svg';

export const HeroSproutScene = ({ width = 320, height = 220 }) => (
  <Svg width={width} height={height} viewBox="0 0 320 220">
    {/* Warm peach sky background */}
    <Rect x="0" y="0" width="320" height="220" rx="28" fill="#FBE6DA" />
    {/* Soft clouds */}
    <Rect x="22" y="28" width="90" height="26" rx="13" fill="#FFF3EB" />
    <Rect x="50" y="18" width="52" height="20" rx="10" fill="#FFF3EB" />
    <Rect x="176" y="42" width="110" height="30" rx="15" fill="#F4C7AA" opacity="0.55" />
    {/* Golden sun */}
    <Circle cx="240" cy="70" r="38" fill="#F7CE68" />
    <Circle cx="240" cy="70" r="46" fill="#F7CE68" opacity="0.25" />
    {/* Rolling green hills */}
    <Path d="M0 155 Q70 112 155 150 Q245 110 320 148 L320 220 L0 220 Z" fill="#68BC8A" />
    <Path d="M0 176 Q110 138 210 175 Q270 152 320 168 L320 220 L0 220 Z" fill="#4BA373" />
    {/* Purple Tamil Temple Gopuram */}
    <G transform="translate(36, 62)">
      <Rect x="4" y="88" width="56" height="14" rx="2" fill="#5D51D4" />
      <Rect x="10" y="70" width="44" height="18" rx="2" fill="#6C60E0" />
      <Rect x="16" y="52" width="32" height="18" rx="2" fill="#786DE8" />
      <Rect x="22" y="34" width="20" height="18" rx="2" fill="#847AF0" />
      <Path d="M24 34 L32 14 L40 34 Z" fill="#5D51D4" />
      <Circle cx="32" cy="12" r="3.5" fill="#F7CE68" />
      {/* Doorway */}
      <Path d="M25 102 L25 84 Q32 76 39 84 L39 102 Z" fill="#F7CE68" />
    </G>
    {/* Stacked study books on right */}
    <G transform="translate(218, 150)">
      <Rect x="0" y="28" width="84" height="14" rx="4" fill="#3B82A6" />
      <Rect x="8" y="14" width="76" height="14" rx="4" fill="#4C44B8" />
      <Rect x="2" y="0" width="68" height="14" rx="4" fill="#E39B1D" />
      <Rect x="10" y="3" width="42" height="3" rx="1.5" fill="#FFF7DE" opacity="0.6" />
    </G>
    {/* Cute Sprout Mascot Center */}
    <G transform="translate(152, 88)">
      {/* Stem & leaves */}
      <Path d="M22 24 C22 10 21 2 22 -4" stroke="#228B4E" strokeWidth="5" strokeLinecap="round" fill="none" />
      <Path d="M20 4 C6 -6 -6 -4 -8 8 C4 14 14 12 20 4 Z" fill="#2E9E5B" />
      <Path d="M24 2 C38 -8 50 -6 52 6 C40 12 30 10 24 2 Z" fill="#228B4E" />
      {/* Legs */}
      <Path d="M12 72 L10 88" stroke="#1E1B18" strokeWidth="5" strokeLinecap="round" />
      <Path d="M32 72 L34 88" stroke="#1E1B18" strokeWidth="5" strokeLinecap="round" />
      {/* Round orange body */}
      <Circle cx="22" cy="48" r="30" fill="#EA6520" />
      {/* Cream belly/face */}
      <Ellipse cx="22" cy="54" rx="19" ry="16" fill="#FFF3E8" />
      {/* Eyes */}
      <Circle cx="15" cy="50" r="2.8" fill="#1E1B18" />
      <Circle cx="29" cy="50" r="2.8" fill="#1E1B18" />
      {/* Rosy cheeks */}
      <Circle cx="10" cy="56" r="3" fill="#F6A68A" opacity="0.8" />
      <Circle cx="34" cy="56" r="3" fill="#F6A68A" opacity="0.8" />
      {/* Happy smile */}
      <Path d="M17 57 Q22 63 27 57" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* Tiny arms */}
      <Path d="M-6 46 Q-14 40 -10 32" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <Path d="M50 46 Q58 40 54 32" stroke="#1E1B18" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </G>
  </Svg>
);

export const MiniSproutAvatar = ({ size = 44 }) => (
  <Svg width={size} height={size} viewBox="0 0 60 60">
    <Path d="M30 19 L30 9" stroke="#228B4E" strokeWidth="3.5" strokeLinecap="round" />
    <Path d="M29 12 C21 5 14 7 13 14 C20 17 25 16 29 12 Z" fill="#2E9E5B" />
    <Path d="M31 12 C39 5 46 7 47 14 C40 17 35 16 31 12 Z" fill="#228B4E" />
    <Circle cx="30" cy="36" r="18" fill="#EA6520" />
    <Ellipse cx="30" cy="40" rx="11.5" ry="9.5" fill="#FFF3E8" />
    <Circle cx="26" cy="38" r="1.9" fill="#1E1B18" />
    <Circle cx="34" cy="38" r="1.9" fill="#1E1B18" />
    <Path d="M27 42 Q30 45.5 33 42" stroke="#1E1B18" strokeWidth="1.8" strokeLinecap="round" fill="none" />
  </Svg>
);

export const TrophyIllustration = ({ size = 76 }) => (
  <Svg width={size} height={size} viewBox="0 0 80 80">
    <Circle cx="40" cy="40" r="36" fill="#FBF1D4" />
    {/* Sparkles */}
    <Circle cx="18" cy="24" r="2.5" fill="#DE5B18" />
    <Circle cx="62" cy="22" r="2.8" fill="#5B52A3" />
    <Circle cx="64" cy="48" r="2" fill="#1F7A61" />
    <Circle cx="16" cy="52" r="2" fill="#E39B1D" />
    {/* Handles */}
    <Path d="M25 28 C16 28 16 42 26 42" stroke="#E39B1D" strokeWidth="4" fill="none" strokeLinecap="round" />
    <Path d="M55 28 C64 28 64 42 54 42" stroke="#E39B1D" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Cup */}
    <Path d="M25 22 H55 V38 C55 48 48 53 40 53 C32 53 25 48 25 38 Z" fill="#F4B731" />
    <Path d="M30 22 H37 V38 C37 44 35 49 32 50 C29 47 28 43 28 38 Z" fill="#FBD674" opacity="0.65" />
    {/* Stem & Base */}
    <Rect x="36" y="52" width="8" height="8" rx="1" fill="#D99416" />
    <Rect x="27" y="60" width="26" height="6" rx="3" fill="#B87A0E" />
  </Svg>
);

export const PillarIcon = ({ size = 34, color = '#4F46A5' }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Rect x="4" y="30" width="32" height="5" rx="2" fill={color} />
    <Rect x="6" y="10" width="28" height="4.5" rx="2" fill={color} />
    <Path d="M20 3 L35 10 H5 Z" fill={color} />
    <Rect x="10" y="15" width="4.5" height="15" rx="1" fill={color} />
    <Rect x="17.75" y="15" width="4.5" height="15" rx="1" fill={color} />
    <Rect x="25.5" y="15" width="4.5" height="15" rx="1" fill={color} />
  </Svg>
);

export const CircularProgressRing = ({
  size = 112,
  strokeWidth = 11,
  progress = 0.5,
  color = '#DE5B18',
  trackColor = '#EFE8DF',
  children,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const strokeDashoffset = circumference * (1 - clamped);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={trackColor}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        fill="none"
        rotation="-90"
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
};

export const BulbIcon = ({ size = 18, color = '#A97510' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.8 1.2 1.7 1.3 2.5h5.4c.1-.8.5-1.7 1.3-2.5A6 6 0 0012 3z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const TargetIcon = ({ size = 20, color = '#C85017' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={2} fill="none" />
    <Circle cx="12" cy="12" r="5" stroke={color} strokeWidth={2} fill="none" />
    <Circle cx="12" cy="12" r="1.8" fill={color} />
  </Svg>
);

export const BellIcon = ({ size = 20, color = '#1E1B18' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const ChartBarIcon = ({ size = 20, color = '#1E1B18' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Line x1="5" y1="20" x2="19" y2="20" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Line x1="8" y1="20" x2="8" y2="12" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    <Line x1="12" y1="20" x2="12" y2="7" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    <Line x1="16" y1="20" x2="16" y2="10" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);
