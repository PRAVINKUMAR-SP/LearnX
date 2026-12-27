import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { LearnXLogo } from '../components/LearnXLogo';

const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
const NAME_REGEX = /^[a-zA-Z][a-zA-Z\s.]*$/;

function validateFields(name, email, phone) {
  const errs = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();
  const digitsPhone = phone.replace(/\D/g, '');

  if (!trimmedName) {
    errs.name = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errs.name = 'Name must be at least 2 characters.';
  } else if (!NAME_REGEX.test(trimmedName)) {
    errs.name = 'Name should contain only letters and spaces.';
  }

  if (!trimmedEmail) {
    errs.email = 'Email address is required.';
  } else if (!GMAIL_REGEX.test(trimmedEmail)) {
    errs.email = 'Email must be a valid @gmail.com address.';
  }

  if (!digitsPhone) {
    errs.phone = 'Phone number is required.';
  } else if (digitsPhone.length !== 10) {
    errs.phone = `Phone number must be exactly 10 digits (${digitsPhone.length}/10).`;
  }

  return errs;
}

export const LoginScreen = () => {
  const { registerUser, theme } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const errors = validateFields(name, email, phone);
  const showErr = field => (submitted || touched[field]) && errors[field];

  const handlePhoneChange = val => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
  };

  const handleRegister = async () => {
    setSubmitted(true);
    const currentErrors = validateFields(name, email, phone);
    if (Object.keys(currentErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.replace(/\D/g, ''),
        joinedAt: new Date().toISOString(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.formScroll}
          keyboardShouldPersistTaps="handled">
          <View style={styles.formHeader}>
            <LearnXLogo size={110} showWordmark dark={theme.isDark} />
            <Text style={[styles.formTitle, { color: theme.text }]}>
              Create your profile
            </Text>
            <Text style={[styles.formSub, { color: theme.textSubtle }]}>
              All test results & scores are saved under your account
            </Text>
          </View>

          <View style={styles.formFields}>
            {/* Full Name */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                Full Name *
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: theme.surface,
                    borderColor: showErr('name') ? theme.danger : theme.border,
                  },
                ]}>
                <Icon
                  name="profile"
                  size={18}
                  color={showErr('name') ? theme.danger : theme.textSubtle}
                />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  onBlur={() => setTouched(t => ({ ...t, name: true }))}
                  placeholder="Enter your full name"
                  placeholderTextColor={theme.textSubtle}
                  style={[styles.input, { color: theme.text }]}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
              </View>
              {showErr('name') ? (
                <Text style={[styles.fieldError, { color: theme.danger }]}>
                  {errors.name}
                </Text>
              ) : null}
            </View>

            {/* Email (@gmail.com) */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                Gmail Address *
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: theme.surface,
                    borderColor: showErr('email') ? theme.danger : theme.border,
                  },
                ]}>
                <Icon
                  name="mail"
                  size={18}
                  color={showErr('email') ? theme.danger : theme.textSubtle}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  onBlur={() => setTouched(t => ({ ...t, email: true }))}
                  placeholder="yourname@gmail.com"
                  placeholderTextColor={theme.textSubtle}
                  style={[styles.input, { color: theme.text }]}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  returnKeyType="next"
                />
              </View>
              {showErr('email') ? (
                <Text style={[styles.fieldError, { color: theme.danger }]}>
                  {errors.email}
                </Text>
              ) : null}
            </View>

            {/* Phone Number (10 digits only) */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                Phone Number *
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: theme.surface,
                    borderColor: showErr('phone') ? theme.danger : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.cc,
                    { color: showErr('phone') ? theme.danger : theme.textMuted },
                  ]}>
                  +91
                </Text>
                <TextInput
                  value={phone}
                  onChangeText={handlePhoneChange}
                  onBlur={() => setTouched(t => ({ ...t, phone: true }))}
                  placeholder="10-digit mobile number"
                  placeholderTextColor={theme.textSubtle}
                  style={[styles.input, { color: theme.text }]}
                  keyboardType="number-pad"
                  maxLength={10}
                  returnKeyType="done"
                />
                <Text style={[styles.digitCount, { color: theme.textSubtle }]}>
                  {phone.length}/10
                </Text>
              </View>
              {showErr('phone') ? (
                <Text style={[styles.fieldError, { color: theme.danger }]}>
                  {errors.phone}
                </Text>
              ) : null}
            </View>

            <Pressable
              onPress={handleRegister}
              disabled={submitting}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: theme.primary,
                  opacity: submitting ? 0.7 : pressed ? 0.9 : 1,
                },
              ]}>
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Register & Continue</Text>
              )}
            </Pressable>

            <Text style={[styles.syncNote, { color: theme.textSubtle }]}>
              Register once — next time LEARNX opens directly to Home.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  formScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  formTitle: { fontSize: 24, fontWeight: '900', marginTop: 12 },
  formSub: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  formFields: {
    width: '100%',
  },
  field: { marginBottom: 16 },
  label: { fontSize: 12.5, fontWeight: '700', marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.2,
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
  },
  cc: { fontSize: 14, fontWeight: '800' },
  input: { flex: 1, fontSize: 14.5, paddingVertical: 0 },
  digitCount: { fontSize: 11.5, fontWeight: '700' },
  fieldError: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
    marginLeft: 4,
  },
  primaryBtn: {
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
  syncNote: {
    fontSize: 11.5,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 14,
  },
});
