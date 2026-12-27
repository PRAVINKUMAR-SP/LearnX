import React from 'react';
import Svg, { Path, Circle, Rect, Polyline, Line } from 'react-native-svg';
export const Icon = ({ name, size = 20, color = '#0F172A', strokeWidth = 2, }) => {
    const p = {
        stroke: color,
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        fill: 'none',
    };
    switch (name) {
        case 'home':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z" {...p}/>
        </Svg>);
        case 'test':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="5" y="3" width="14" height="18" rx="2" {...p}/>
          <Path d="M9 9l2 2 4-4" {...p}/>
          <Line x1="9" y1="15" x2="15" y2="15" {...p}/>
          <Line x1="9" y1="18" x2="13" y2="18" {...p}/>
        </Svg>);
        case 'prepare':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M2 4h6a4 4 0 014 4v13a3 3 0 00-3-3H2z" {...p}/>
          <Path d="M22 4h-6a4 4 0 00-4 4v13a3 3 0 013-3h7z" {...p}/>
        </Svg>);
        case 'profile':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="8" r="4" {...p}/>
          <Path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" {...p}/>
        </Svg>);
        case 'bookmark':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" {...p}/>
        </Svg>);
        case 'bookmark-filled':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z" fill={color} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round"/>
        </Svg>);
        case 'flame':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 2c1 4-1 6-1 6s-2-1.5-2-3.5C6.5 7 5 10.5 5 14a7 7 0 0014 0c0-4.5-3.5-8.5-7-12z" {...p}/>
          <Path d="M12 18a2.5 2.5 0 002.5-2.5c0-1.5-2.5-3.5-2.5-3.5S9.5 14 9.5 15.5A2.5 2.5 0 0012 18z" {...p}/>
        </Svg>);
        case 'star':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" fill={color} stroke={color} strokeWidth={1.2} strokeLinejoin="round"/>
        </Svg>);
        case 'check':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="4 12 9 17 20 6" {...p}/>
        </Svg>);
        case 'x':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="6" y1="6" x2="18" y2="18" {...p}/>
          <Line x1="18" y1="6" x2="6" y2="18" {...p}/>
        </Svg>);
        case 'chevron-left':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="15 18 9 12 15 6" {...p}/>
        </Svg>);
        case 'chevron-right':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="9 18 15 12 9 6" {...p}/>
        </Svg>);
        case 'search':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="11" cy="11" r="7" {...p}/>
          <Line x1="20" y1="20" x2="16.2" y2="16.2" {...p}/>
        </Svg>);
        case 'grid':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4" y="4" width="6" height="6" rx="1" {...p}/>
          <Rect x="14" y="4" width="6" height="6" rx="1" {...p}/>
          <Rect x="4" y="14" width="6" height="6" rx="1" {...p}/>
          <Rect x="14" y="14" width="6" height="6" rx="1" {...p}/>
        </Svg>);
        case 'moon':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" {...p}/>
        </Svg>);
        case 'sun':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="4" {...p}/>
          <Line x1="12" y1="2" x2="12" y2="5" {...p}/>
          <Line x1="12" y1="19" x2="12" y2="22" {...p}/>
          <Line x1="2" y1="12" x2="5" y2="12" {...p}/>
          <Line x1="19" y1="12" x2="22" y2="12" {...p}/>
          <Line x1="4.9" y1="4.9" x2="7.1" y2="7.1" {...p}/>
          <Line x1="16.9" y1="16.9" x2="19.1" y2="19.1" {...p}/>
          <Line x1="19.1" y1="4.9" x2="16.9" y2="7.1" {...p}/>
          <Line x1="7.1" y1="16.9" x2="4.9" y2="19.1" {...p}/>
        </Svg>);
        case 'logout':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" {...p}/>
          <Polyline points="16 17 21 12 16 7" {...p}/>
          <Line x1="21" y1="12" x2="9" y2="12" {...p}/>
        </Svg>);
        case 'clock':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="9" {...p}/>
          <Polyline points="12 7 12 12 15.5 14" {...p}/>
        </Svg>);
        case 'award':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="9" r="6" {...p}/>
          <Path d="M8.5 14L7 22l5-3 5 3-1.5-8" {...p}/>
        </Svg>);
        case 'eye':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" {...p}/>
          <Circle cx="12" cy="12" r="3" {...p}/>
        </Svg>);
        case 'eye-off':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M17.9 17.9A10.6 10.6 0 0112 19C6 19 2 12 2 12a18.6 18.6 0 015.1-5.9" {...p}/>
          <Path d="M9.9 5.2A9.8 9.8 0 0112 5c6 0 10 7 10 7a18.6 18.6 0 01-2.5 3.4" {...p}/>
          <Line x1="3" y1="3" x2="21" y2="21" {...p}/>
        </Svg>);
        case 'refresh':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M21 12a9 9 0 11-2.64-6.36" {...p}/>
          <Polyline points="21 3 21 9 15 9" {...p}/>
        </Svg>);
        case 'layers':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="12 2 2 7 12 12 22 7 12 2" {...p}/>
          <Polyline points="2 12 12 17 22 12" {...p}/>
          <Polyline points="2 17 12 22 22 17" {...p}/>
        </Svg>);
        case 'zap':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" {...p}/>
        </Svg>);
        case 'lock':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4" y="11" width="16" height="10" rx="2" {...p}/>
          <Path d="M8 11V7a4 4 0 018 0v4" {...p}/>
        </Svg>);
        case 'mail':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="3" y="5" width="18" height="14" rx="2" {...p}/>
          <Polyline points="3 7 12 13 21 7" {...p}/>
        </Svg>);
        case 'info':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="9" {...p}/>
          <Line x1="12" y1="11" x2="12" y2="16" {...p}/>
          <Circle cx="12" cy="8" r="0.7" fill={color}/>
        </Svg>);
        case 'trash':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="3 6 5 6 21 6" {...p}/>
          <Path d="M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" {...p}/>
        </Svg>);
        case 'play':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6 4l14 8-14 8V4z" fill={color}/>
        </Svg>);
        case 'edit':
            return (<Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 20h9" {...p}/>
          <Path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" {...p}/>
        </Svg>);
    }
};
