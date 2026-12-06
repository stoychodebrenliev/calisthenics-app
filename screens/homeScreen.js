import { View, Text, StyleSheet, Pressable, Alert, ScrollView, RefreshControl } from 'react-native';
import { supabase } from '../lib/supabase';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen({ navigation }) {

    const [userName, setUserName] = useState('')
    const [showWelcome, setShowWelcome] = useState(true);
    const [workouts, setWorkouts] = useState([]);

    const [refreshing, setRefreshing] = useState(false);

    async function onRefresh() {
        setRefreshing(true);

        try {
            await getUser();
        } finally {
            setRefreshing(false);
        }
    }

    const getUser = useCallback(async () => {
        const { data, error } = await supabase.auth.getUser();

        if (error) {
            Alert.alert('Error', error.message);
            return;
        }

        setUserName(data.user?.user_metadata?.username ?? '');

        const { data: workoutData, error: workoutError } = await supabase
            .from('training_logs')
            .select(`
                id,
                skill_id,
                workout_date,
                duration_minutes,
                completed,
                skills(name)
            `)
            .eq('user_id', data.user.id)
            .order('workout_date', { ascending: false });

        if (workoutError) {
            console.log('Workout error:', workoutError.message);
            return;
        }

        setWorkouts(workoutData ?? []);
    }, []);

    useFocusEffect(
        useCallback(() => {
            getUser();
        }, [getUser])
    );

    useEffect(() => {
        const unsubscribe = navigation.addListener('blur', () => {
            setShowWelcome(false);
        });

        return unsubscribe;
    }, [navigation]);

    function handleDeleteWorkout(workoutId) {
        Alert.alert(
            'Delete Workout',
            'Are you sure you want to delete this workout?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const { error } = await supabase
                            .from('training_logs')
                            .delete()
                            .eq('id', workoutId);

                        if (error) {
                            Alert.alert('Delete failed', error.message);
                            return;
                        }

                        setWorkouts(current =>
                            current.filter(workout => workout.id !== workoutId)
                        );
                    },
                },
            ]
        );
    }

    return (
        <SafeAreaView
            edges={['top']}
            style={{ flex: 1, backgroundColor: '#121212' }}
        >
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 30 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#E8C76A"
                        colors={['#E8C76A']}
                    />
                }
            >
                <Text style={styles.welcomeText}>
                    {showWelcome
                        ? `Welcome back, ${userName}!`
                        : 'Your Training Dashboard'}
                </Text>
                <Text style={styles.secondWelcome}>
                    Ready to master your next skill?
                </Text>

                <Text style={styles.sectionTitle}>
                    Recent Workouts
                </Text>

                {workouts.length === 0 ? (
                    <Text style={styles.emptyText}>
                        No workouts yet.
                    </Text>
                ) : (
                    workouts.slice(0, 5).map((workout) => (
                        <View key={workout.id} style={styles.workoutCard}>

                            <View style={styles.workoutHeader}>

                                <Text style={styles.workoutName}>
                                    {workout.skills?.name ?? 'Unknown Skill'}
                                </Text>

                                <View style={styles.actionButtons}>

                                    <Pressable
                                        style={{ padding: 6 }} onPress={() => navigation.navigate('AddWorkout', { workout })}
                                    >
                                        <Text style={styles.editButtonText}>Edit</Text>
                                    </Pressable>

                                    <Pressable
                                        onPress={() => handleDeleteWorkout(workout.id)}
                                    >
                                        <Text style={styles.deleteButtonText}>Delete</Text>
                                    </Pressable>

                                </View>

                            </View>

                            <Text style={styles.workoutDetails}>
                                {workout.workout_date} • {workout.duration_minutes} min
                            </Text>

                            <View style={styles.statusRow}>
                                {workout.completed && (
                                    <Ionicons
                                        name="checkmark-circle"
                                        size={18}
                                        color="#4CAF50"
                                    />
                                )}

                                <Text
                                    style={[
                                        styles.workoutStatus,
                                        { color: workout.completed ? '#4CAF50' : '#AAAAAA' }
                                    ]}
                                >
                                    {workout.completed ? 'Completed' : 'Not completed'}
                                </Text>
                            </View>

                        </View>
                    ))
                )}

                <Pressable
                    style={styles.addWorkoutButton}
                    onPress={() => navigation.navigate('AddWorkout')}
                >
                    <Text style={styles.addWorkoutText}>
                        + Add Workout
                    </Text>
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#F5F5F5',
        paddingLeft: 16,
        paddingTop: 14,
        paddingBottom: 12
    },
    secondWelcome: {
        fontSize: 15,
        color: '#ccc',
        paddingLeft: 16,

    },

    addWorkoutButton: {
        backgroundColor: '#E8C76A',
        marginHorizontal: 16,
        marginTop: 24,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },

    addWorkoutText: {
        color: '#121212',
        fontWeight: 'bold',
        fontSize: 16
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#F5F5F5',
        marginTop: 30,
        marginBottom: 15,
        paddingLeft: 16
    },

    workoutCard: {
        backgroundColor: '#1F1F1F',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        marginHorizontal: 10
    },

    workoutName: {
        color: '#F5F5F5',
        fontSize: 17,
        fontWeight: '600',
    },

    workoutDetails: {
        color: '#AAAAAA',
        marginTop: 8,
    },

    workoutStatus: {
        fontSize: 14,
        fontWeight: '500'
    },

    emptyText: {
        color: '#AAAAAA',
        fontSize: 14,
        paddingLeft: 16
    },

    deleteButtonText: {
        color: '#E65643',
        fontSize: 14,
        fontWeight: '600',
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
    },

    editButtonText: {
        color: '#E8C76A',
        fontSize: 14,
        fontWeight: '600',
    },

    workoutHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    actionButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
})