import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator,
    StatusBar,
    LayoutAnimation,
    UIManager
} from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';


if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

type UserRole = 'CLIENT' | 'BARBER';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function RegisterScreen() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<UserRole>('CLIENT');
    const [isLoading, setIsLoading] = useState(false);
    
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

    const handleRoleChange = (newRole: UserRole) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setRole(newRole);
    };

    const handleRegister = async () => {
        if (!fullName || !email || !phoneNumber || !password || !confirmPassword) {
            Alert.alert('Hold on', 'Please fill in all fields to create your account.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${BACKEND_URL}/v1/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                    full_name: fullName.trim(),
                    phone_number: phoneNumber.trim(),
                    role,
                }),
            });

            const data = await response.json();
            if (data.success) {
                router.push({ pathname: '/(auth)/verify', params: { email } });
            } else {
                Alert.alert('Registration Failed', data.error?.message || 'Try again later.');
            }
        } catch (error) {
            Alert.alert('Connection Error', 'Unable to connect to the server. Check your IP/Firewall.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar barStyle="light-content" />
            <ScrollView 
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.innerContainer}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>Join us to get the best experience</Text>
                    </View>

                    <View style={styles.rolePickerContainer}>
                        <View style={styles.rolePickerBackground}>
                            <View style={[
                                styles.activeIndicator, 
                                { left: role === 'CLIENT' ? 4 : '50%' }
                            ]} />
                            
                            <TouchableOpacity 
                                style={styles.roleOption}
                                onPress={() => handleRoleChange('CLIENT')}
                                activeOpacity={1}
                            >
                                <Ionicons 
                                    name="person" 
                                    size={18} 
                                    color={role === 'CLIENT' ? '#fff' : Colors.textMuted} 
                                />
                                <Text style={[styles.roleOptionText, role === 'CLIENT' && styles.roleOptionTextActive]}>
                                    Client
                                </Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={styles.roleOption}
                                onPress={() => handleRoleChange('BARBER')}
                                activeOpacity={1}
                            >
                                <Ionicons 
                                    name="cut" 
                                    size={18} 
                                    color={role === 'BARBER' ? '#fff' : Colors.textMuted} 
                                />
                                <Text style={[styles.roleOptionText, role === 'BARBER' && styles.roleOptionTextActive]}>
                                    Barber
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Full Name</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons name="person-outline" size={20} color={Colors.primary} style={styles.icon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="John Doe"
                                    placeholderTextColor="#555"
                                    value={fullName}
                                    onChangeText={setFullName}
                                    editable={!isLoading}
                                />
                            </View>
                        </View>

                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Email Address</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons name="mail-outline" size={20} color={Colors.primary} style={styles.icon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="you@example.com"
                                    placeholderTextColor="#555"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    editable={!isLoading}
                                />
                            </View>
                        </View>

                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Phone Number</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons name="call-outline" size={20} color={Colors.primary} style={styles.icon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="+234..."
                                    placeholderTextColor="#555"
                                    value={phoneNumber}
                                    onChangeText={setPhoneNumber}
                                    keyboardType="phone-pad"
                                    editable={!isLoading}
                                />
                            </View>
                        </View>

                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons name="lock-closed-outline" size={20} color={Colors.primary} style={styles.icon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Create a password"
                                    placeholderTextColor="#555"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!isPasswordVisible}
                                    editable={!isLoading}
                                />
                                <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                                    <Ionicons 
                                        name={isPasswordVisible ? "eye-off-outline" : "eye-outline"} 
                                        size={20} 
                                        color={Colors.textMuted} 
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.inputWrapper}>
                            <Text style={styles.label}>Confirm Password</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} style={styles.icon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Confirm your password"
                                    placeholderTextColor="#555"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!isConfirmPasswordVisible}
                                    editable={!isLoading}
                                />
                                <TouchableOpacity onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}>
                                    <Ionicons 
                                        name={isConfirmPasswordVisible ? "eye-off-outline" : "eye-outline"} 
                                        size={20} 
                                        color={Colors.textMuted} 
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
                            onPress={handleRegister}
                            activeOpacity={0.85}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.buttonText}>Create Account</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already have an account? </Text>
                            <Link href="/(auth)/login" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.footerLink}>Sign In</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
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
        paddingHorizontal: 32,
        paddingVertical: 60,
    },
    innerContainer: {
        width: '100%',
        maxWidth: 400,
    },
    header: {
        marginBottom: 32,
        marginTop: 30,
        alignItems: 'center',
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textMuted,
        marginTop: 8,
        textAlign: 'center',
    },
    rolePickerContainer: {
        marginBottom: 32,
        alignItems: 'center',
    },
    rolePickerBackground: {
        flexDirection: 'row',
        backgroundColor: Colors.inputBackground,
        padding: 4,
        borderRadius: 16,
        width: '100%',
        height: 56,
        position: 'relative',
        borderWidth: 1,
        borderColor: '#222',
    },
    activeIndicator: {
        position: 'absolute',
        top: 4,
        bottom: 4,
        width: '48%',
        backgroundColor: Colors.primary,
        borderRadius: 12,
    },
    roleOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        zIndex: 2,
    },
    roleOptionText: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textMuted,
    },
    roleOptionTextActive: {
        color: '#fff',
    },
    form: {
        width: '100%',
    },
    inputWrapper: {
        marginBottom: 18,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
        marginBottom: 8,
        marginLeft: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.inputBackground,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: '#222',
    },
    icon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '500',
    },
    primaryButton: {
        backgroundColor: Colors.primary,
        borderRadius: 18,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 15,
        elevation: 6,
    },
    buttonDisabled: {
        opacity: 0.7,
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