import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export const UnitIcon = ({ unit, size = 24, color = '#DE5B18' }) => {
  const s = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };

  switch (unit) {
    case 'Unit I': // General Science - Flask / Beaker
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M9 3h6M10 3v6.5L5 19a2 2 0 001.7 3h10.6a2 2 0 001.7-3l-5-9.5V3" {...s} />
          <Line x1="7.5" y1="15.5" x2="16.5" y2="15.5" {...s} />
          <Circle cx="10.5" cy="18.5" r="0.9" fill={color} />
          <Circle cx="13.8" cy="17.8" r="0.7" fill={color} />
        </Svg>
      );
    case 'Unit II': // Current Events - Globe
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="9" {...s} />
          <Line x1="3" y1="12" x2="21" y2="12" {...s} />
          <Path d="M12 3a14 14 0 010 18M12 3a14 14 0 000 18" {...s} />
        </Svg>
      );
    case 'Unit III': // Geography & Environment - Mountain & Sun
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="3 19 9 9 14 16 17 12 21 19" {...s} />
          <Line x1="3" y1="19" x2="21" y2="19" {...s} />
          <Circle cx="17" cy="6.5" r="2.2" {...s} />
        </Svg>
      );
    case 'Unit IV': // Indian History - Scroll / Manuscript
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6 4h11a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" {...s} />
          <Line x1="8" y1="9" x2="15" y2="9" {...s} />
          <Line x1="8" y1="13" x2="15" y2="13" {...s} />
          <Line x1="8" y1="16.5" x2="12" y2="16.5" {...s} />
        </Svg>
      );
    case 'Unit V': // Indian Polity - Parliament / Pillar
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3L4 8h16L12 3z" fill={color} />
          <Line x1="6" y1="10" x2="6" y2="17" {...s} />
          <Line x1="12" y1="10" x2="12" y2="17" {...s} />
          <Line x1="18" y1="10" x2="18" y2="17" {...s} />
          <Rect x="3.5" y="18" width="17" height="2.8" rx="1.2" fill={color} />
        </Svg>
      );
    case 'Unit VI': // Indian Economy - Growth Chart
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="4 16 9 11 13 14 20 6.5" {...s} />
          <Polyline points="15.5 6.5 20 6.5 20 11" {...s} />
          <Line x1="4" y1="20" x2="20" y2="20" {...s} />
        </Svg>
      );
    case 'Unit VII': // Indian National Movement - Flag
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="5" y1="3.5" x2="5" y2="21" {...s} />
          <Path d="M5 4.5h12l-2.5 4L17 12.5H5" fill={color} opacity="0.2" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );
    case 'Unit VIII': // TN History & Culture - Temple Gopuram
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3l3 4H9l3-4z" fill={color} />
          <Rect x="8" y="7" width="8" height="4" rx="0.8" {...s} />
          <Rect x="6" y="11" width="12" height="4" rx="0.8" {...s} />
          <Rect x="4" y="15" width="16" height="5" rx="0.8" {...s} />
          <Path d="M10.5 20v-2.8a1.5 1.5 0 013 0V20" {...s} />
        </Svg>
      );
    case 'Unit IX': // TN Development Admin - Civic Building
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4" y="5" width="16" height="15" rx="2" {...s} />
          <Line x1="9" y1="9" x2="9" y2="9.1" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
          <Line x1="15" y1="9" x2="15" y2="9.1" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
          <Line x1="9" y1="13" x2="9" y2="13.1" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
          <Line x1="15" y1="13" x2="15" y2="13.1" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M10 20v-3.5h4V20" {...s} />
        </Svg>
      );
    case 'Unit X': // Aptitude & Mental Ability - Calculator / Grid
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4.5" y="3.5" width="15" height="17" rx="2.5" {...s} />
          <Line x1="8" y1="7.5" x2="16" y2="7.5" {...s} />
          <Circle cx="8.5" cy="12" r="1" fill={color} />
          <Circle cx="12" cy="12" r="1" fill={color} />
          <Circle cx="15.5" cy="12" r="1" fill={color} />
          <Circle cx="8.5" cy="16" r="1" fill={color} />
          <Circle cx="12" cy="16" r="1" fill={color} />
          <Circle cx="15.5" cy="16" r="1" fill={color} />
        </Svg>
      );
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M2 5h6a4 4 0 014 4v11a3 3 0 00-3-3H2z" {...s} />
          <Path d="M22 5h-6a4 4 0 00-4 4v11a3 3 0 013-3h7z" {...s} />
        </Svg>
      );
  }
};
