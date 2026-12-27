import React from 'react';
import { StyleSheet, View } from 'react-native';
export const ProgressBar = ({ progress, color, trackColor, height = 8, }) => {
    const clamped = Math.max(0, Math.min(1, progress));
    return (<View style={[
            styles.track,
            { backgroundColor: trackColor, height, borderRadius: height / 2 },
        ]}>
      <View style={[
            styles.fill,
            {
                backgroundColor: color,
                width: `${clamped * 100}%`,
                height,
                borderRadius: height / 2,
            },
        ]}/>
    </View>);
};
const styles = StyleSheet.create({
    track: {
        width: '100%',
        overflow: 'hidden',
    },
    fill: {},
});
