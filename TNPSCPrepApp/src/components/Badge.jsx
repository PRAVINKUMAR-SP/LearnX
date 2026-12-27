import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
export const Badge = ({ label, color, backgroundColor, small = false, }) => (<View style={[
        styles.badge,
        { backgroundColor },
        small ? styles.badgeSmall : null,
    ]}>
    <Text style={[
        styles.text,
        { color },
        small ? styles.textSmall : null,
    ]} numberOfLines={1}>
      {label}
    </Text>
  </View>);
const styles = StyleSheet.create({
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: 'flex-start',
    },
    badgeSmall: {
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    text: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.2,
    },
    textSmall: {
        fontSize: 10,
    },
});
