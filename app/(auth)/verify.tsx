import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function VerifyScreen() {
    const { email } = useLocalSearchParams<{ email: string }>();
    const { login } = useAuth();
    
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    
    const inputRefs = useRef<(TextInput | null)[]>([]);

    const handleCodeChange = (text: string, index: number) => {
        if (text && !/^\d+$/.test(text)) return;

        const newCode = [...code];
        newCode[index] = text;
        setCode(newCode);

        if (text && index < 5) {
        inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (event: any, index: number) => {
        if (event.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        const verificationCode = code.join('');

        if (verificationCode.length !== 6) {
        Alert.alert('Hold on', 'Please enter the complete 6-digit code');
        return;
        }

        setIsLoading(true);

        try {
        const response = await fetch(`${BACKEND_URL}/v1/auth/verify-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, code: verificationCode }),
        });

        const data = await response.json();

        if (data.success) {
            await login(data.data.tokens, data.data.user);
            router.replace('/(tabs)/explore');
        } else {
            Alert.alert('Verification Failed', data.error?.message || 'Invalid code');
        }
        } catch (error) {
        Alert.alert('Error', 'Unable to verify. Check your internet connection.');
        } finally {
        setIsLoading(false);
        }
    };

    const handleResendCode = async () => {
        setIsResending(true);
        try {
        const response = await fetch(`${BACKEND_URL}/v1/auth/resend-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        const data = await response.json();
        if (data.success) {
            Alert.alert('Sent!', 'A new code is on its way to your email.');
            setCode(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        }
        } catch (error) {
        Alert.alert('Error', 'Failed to resend code.');
        } finally {
        setIsResending(false);
        }
    };

    return (
        <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
        >
        <StatusBar barStyle="light-content" />
        <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.innerContainer}>
            
            <View style={styles.header}>
                <Text style={styles.title}>Verify Email</Text>
                <Text style={styles.subtitle}>
                Enter the 6-digit code sent to{'\n'}
                <Text style={styles.emailText}>{email || 'your email'}</Text>
                </Text>
            </View>

            <View style={styles.codeContainer}>
                {code.map((digit, index) => (
                <TextInput
                    key={index}
                    ref={(ref) => { inputRefs.current[index] = ref; }}
                    style={[
                        styles.codeInput, 
                        digit ? styles.codeInputActive : null
                    ]}
                    value={digit}
                    onChangeText={(text) => handleCodeChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    placeholder="0"
                    placeholderTextColor="#333"
                    editable={!isLoading}
                />
                ))}
            </View>

            <TouchableOpacity
                style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
                onPress={handleVerify}
                activeOpacity={0.85}
                disabled={isLoading}
            >
                {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
                ) : (
                <Text style={styles.buttonText}>Verify & Proceed</Text>
                )}
            </TouchableOpacity>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Didn't receive the code? </Text>
                <TouchableOpacity onPress={handleResendCode} disabled={isResending}>
                <Text style={styles.footerLink}>
                    {isResending ? 'Sending...' : 'Resend Code'}
                </Text>
                </TouchableOpacity>
            </View>

            </View>
        </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    innerContainer: {
        width: '100%',
        maxWidth: 400,
    },
    header: {
        marginBottom: 40,
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textMuted,
        marginTop: 12,
        lineHeight: 24,
        textAlign: 'center',
    },
    emailText: {
        color: Colors.primary,
        fontWeight: '700',
    },
    codeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 40,
    },
    codeInput: {
        width: 48,
        height: 60,
        backgroundColor: Colors.inputBackground,
        borderWidth: 1,
        borderColor: '#222',
        borderRadius: 12,
        fontSize: 24,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    codeInputActive: {
        borderColor: Colors.primary,
        borderWidth: 2,
    },
    primaryButton: {
        backgroundColor: Colors.primary,
        borderRadius: 18,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 15,
        elevation: 6,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 32,
    },
    footerText: {
        fontSize: 15,
        color: Colors.textMuted,
    },
    footerLink: {
        fontSize: 15,
        color: Colors.primary,
        fontWeight: '800',
    },
});