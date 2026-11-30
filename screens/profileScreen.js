import { View, Text, StyleSheet, Pressable, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen({ navigation }) {

    const [imageUri, setImageUri] = useState(null);

    async function pickImage() {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets?.[0]?.uri) {
                setImageUri(result.assets[0].uri);
            }
        } catch (error) {
            Alert.alert('Error', 'Could not open photo library.');
        }
    }

    return (
        <SafeAreaView style={styles.container}>

            <Pressable
                style={styles.backButton}
                onPress={() => navigation.goBack()}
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
                    Choose Profile Photo
                </Text>
            </Pressable>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        padding: 20,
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