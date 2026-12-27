import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from './Icon';

export const OptionButton = ({
  optionKey,
  text,
  state,
  theme,
  onPress,
  disabled = false,
}) => {
  let borderColor = theme.border;
  let bg = theme.surface;
  let circleBg = theme.inputBg;
  let circleText = theme.textMuted;
  let labelColor = theme.text;
  let icon = null;
  let borderWidth = 1.2;

  if (state === 'selected') {
    borderColor = theme.primary;
    borderWidth = 1.8;
    bg = theme.primarySoft;
    circleBg = theme.primary;
    circleText = '#FFFFFF';
  } else if (state === 'correct') {
    borderColor = theme.success;
    borderWidth = 1.8;
    bg = theme.successSoft;
    circleBg = theme.success;
    circleText = '#FFFFFF';
    icon = 'check';
  } else if (state === 'wrong') {
    borderColor = theme.danger;
    borderWidth = 1.8;
    bg = theme.dangerSoft;
    circleBg = theme.danger;
    circleText = '#FFFFFF';
    icon = 'x';
  } else if (state === 'disabled') {
    labelColor = theme.textSubtle;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.container,
        {
          borderColor,
          borderWidth,
          backgroundColor: bg,
          opacity: pressed && !disabled ? 0.88 : 1,
        },
      ]}>
      <View style={[styles.circle, { backgroundColor: circleBg }]}>
        {icon ? (
          <Icon name={icon} size={14} color="#FFFFFF" strokeWidth={3} />
        ) : (
          <Text style={[styles.keyText, { color: circleText }]}>
            {optionKey}
          </Text>
        )}
      </View>
      <Text style={[styles.label, { color: labelColor }]}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 10,
    gap: 12,
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 13,
    fontWeight: '800',
  },
  label: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 20,
    fontWeight: '600',
  },
});
