import { View, Text, StyleSheet, Pressable, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';
import { decode } from 'base64-arraybuffer';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export default function ProfileScreen({ navigation }) {

    const [imageUri, setImageUri] = useState(null);
    const [uploading, setUploading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            async function loadProfilePhoto() {
                const { data: { user }, error } =
                    await supabase.auth.getUser();

                if (error) {
                    console.log('Profile error:', error.message);
                    return;
                }

                const savedAvatar = user?.user_metadata?.avatar_url;

                console.log('Saved avatar URL:', savedAvatar);

                setImageUri(savedAvatar ?? null);
            }

            loadProfilePhoto();
        }, [])
    );

    async function pickImage() {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
                base64: true,
            });

            if (result.canceled) {
                return;
            }

            const photo = result.assets?.[0];

            if (!photo?.base64) {
                Alert.alert('Error', 'Could not read the selected photo.');
                return;
            }

            setUploading(true);

            const { data: { user }, error: authError } =
                await supabase.auth.getUser();

            if (authError || !user) {
                throw new Error('You must be logged in.');
            }

            const filePath = `${user.id}/avatar-${Date.now()}.jpg`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, decode(photo.base64), {
                    contentType: 'image/jpeg',
                    upsert: false,
                });

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            const avatarUrl = data.publicUrl;

            const { error: updateError } = await supabase.auth.updateUser({
                data: {
                    avatar_url: avatarUrl,
                },
            });

            if (updateError) {
                throw updateError;
            }

            setImageUri(avatarUrl);

            Alert.alert('Success', 'Profile photo saved successfully!');

        } catch (error) {
            Alert.alert('Upload failed', error.message);
        } finally {
            setUploading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>

            <Pressable
                style={styles.backButton}
                onPress={() => {
                    if (navigation.canGoBack()) {
                        navigation.goBack();
                    } else {
                        navigation.navigate('MainTabs', { screen: 'Home' });
                    }
                }}
            >
                <Ionicons
                    name="arrow-back-outline"
                    size={20}
                    color="#E8C76A"
                />
                <Text style={styles.backText}>Back</Text>
            </Pressable>

            <Text style={styles.title}>My Profile</Text>

            <Pressable
                style={styles.imageContainer}
                onPress={pickImage}
                disabled={uploading}
            >
                {imageUri ? (
                    <Image
                        source={{ uri: imageUri }}
                        style={styles.profileImage}
                    />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Ionicons
                            name="person-outline"
                            size={55}
                            color="#AAAAAA"
                        />
                    </View>
                )}

                <Text style={styles.changePhotoText}>
                    {uploading ? 'Uploading...' : 'Choose Profile Photo'}
                </Text>
            </Pressable>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#121212',
        padding: 20,
        flex: 1,  
    },

    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        alignSelf: 'flex-start',
        marginBottom: 24,
    },

    backText: {
        color: '#E8C76A',
        fontSize: 16,
    },

    title: {
        color: '#F5F5F5',
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 40,
    },

    imageContainer: {
        alignItems: 'center',
    },

    imagePlaceholder: {
        width: 130,
        height: 130,
        borderRadius: 65,
        backgroundColor: '#1F1F1F',
        justifyContent: 'center',
        alignItems: 'center',
    },

    profileImage: {
        width: 130,
        height: 130,
        borderRadius: 65,
    },

    changePhotoText: {
        color: '#E8C76A',
        fontSize: 16,
        marginTop: 16,
    },
});