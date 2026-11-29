import { View, Text, StyleSheet, Switch, Pressable, TextInput, Platform, Alert, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

export default function AddWorkoutScreen({ navigation, route }) {

    const workoutToEdit = route.params?.workout;
    const isEditing = !!workoutToEdit;

    const [completed, setCompleted] = useState(workoutToEdit?.completed ?? false);
    const [workoutDate, setWorkoutDate] = useState(
        workoutToEdit
            ? new Date(`${workoutToEdit.workout_date}T12:00:00`)
            : new Date()
    );
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [skills, setSkills] = useState([]);
    const [selectedSkillId, setSelectedSkillId] = useState(
        workoutToEdit?.skill_id ?? null);
    const [duration, setDuration] = useState(
        workoutToEdit ? String(workoutToEdit.duration_minutes) : '');


    useEffect(() => {
        async function fetchSkills() {
            const { data, error } = await supabase
                .from('skills')
                .select('id, name');

            if (error) {
                Alert.alert('Skills error:', error.message);
                return;
            }

            setSkills(data ?? []);
        }

        fetchSkills();
    }, []);

    async function handleSaveWorkout() {

        if (selectedSkillId === null) {
            Alert.alert('Error', 'Please select a skill.');
            return;
        }

        if (!duration.trim()) {
            Alert.alert('Error', 'Please enter workout duration.');
            return;
        }

        const durationMinutes = Number(duration);

        if (!Number.isSafeInteger(durationMinutes) || durationMinutes <= 0) {
            Alert.alert('Error', 'Duration must be a positive whole number.');
            return;
        }

        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            Alert.alert('Error', 'Please log in to save a workout.');
            return;
        }

        const year = workoutDate.getFullYear();
        const month = String(workoutDate.getMonth() + 1).padStart(2, '0');
        const day = String(workoutDate.getDate()).padStart(2, '0');

        const formattedDate = `${year}-${month}-${day}`;

        const workoutData = {
            user_id: user.id,
            skill_id: selectedSkillId,
            workout_date: formattedDate,
            duration_minutes: durationMinutes,
            completed: completed,
        };

        let error;

        if (isEditing) {
            const result = await supabase
                .from('training_logs')
                .update(workoutData)
                .eq('id', workoutToEdit.id)
                .eq('user_id', user.id);

            error = result.error;

        } else {
            const result = await supabase
                .from('training_logs')
                .insert(workoutData);

            error = result.error;
        }

        if (error) {
            Alert.alert('Save failed', error.message);
            return;
        }

        Alert.alert(
            'Success',
            isEditing
                ? 'Workout updated successfully!'
                : 'Workout saved successfully!',
            [
                {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                },
            ]
        );
    }

    return (

        <SafeAreaView style={styles.container}>
            <Pressable
                style={styles.arrowBack}
                onPress={() => navigation.goBack()}
            >
                <Ionicons
                    name="arrow-back-outline"
                    size={20}
                    color="#E8C76A"
                />
                <Text style={styles.backText}>Back</Text>
            </Pressable>
            <KeyboardAwareScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                bottomOffset={40}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>
                    Add Workout
                </Text>
                <Text style={styles.subtitle}>
                    Log your training session and track your progress.
                </Text>
                <View style={styles.workoutCard}>
                    <Text style={styles.skillLabel}>
                        Select Skill
                    </Text>

                    <View style={styles.skillsContainer}>
                        {skills.map((skill) => (
                            <Pressable
                                key={skill.id}
                                style={[
                                    styles.skillButton,
                                    selectedSkillId === skill.id && styles.selectedSkill
                                ]}
                                onPress={() => setSelectedSkillId(skill.id)}
                            >
                                <Text style={styles.skillButtonText}>
                                    {skill.name}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                    <View style={styles.switchRow}>
                        <Text style={styles.switchLabel}>
                            Workout Completed
                        </Text>

                        <Switch
                            value={completed}
                            onValueChange={setCompleted}
                            trackColor={{ false: '#555555', true: '#E8C76A' }}
                            thumbColor="#F5F5F5"
                        />
                    </View>
                    <Pressable style={styles.dateRow} onPress={() => setShowDatePicker(true)}>
                        <View>
                            <Text style={styles.dateLabel}>
                                Workout Date
                            </Text>

                            <Text style={styles.dateValue}>
                                {workoutDate.toLocaleDateString('en-GB')}
                            </Text>
                        </View>

                        <Ionicons
                            name="calendar-outline"
                            size={24}
                            color="#E8C76A"
                        />
                    </Pressable>

                    <View style={styles.durationSection}>
                        <Text style={styles.durationLabel}>
                            Duration (minutes)
                        </Text>

                        <TextInput
                            style={styles.durationInput}
                            value={duration}
                            onChangeText={setDuration}
                            keyboardType="number-pad"
                            placeholder="e.g. 30"
                            placeholderTextColor="#777777"
                        />
                    </View>
                </View>

                <Pressable style={styles.saveButton} onPress={handleSaveWorkout}>
                    <Text style={styles.saveButtonText}>
                        {isEditing ? 'Update Workout' : 'Save Workout'}
                    </Text>
                </Pressable>

            </KeyboardAwareScrollView >
            {
                Platform.OS === 'ios' ? (
                    <Modal
                        visible={showDatePicker}
                        transparent={true}
                        animationType="fade"
                        onRequestClose={() => setShowDatePicker(false)}
                    >
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalContent}>

                                <Text style={styles.modalTitle}>
                                    Choose Workout Date
                                </Text>

                                {showDatePicker && (
                                    <DateTimePicker
                                        value={workoutDate}
                                        mode="date"
                                        display="inline"
                                        themeVariant="dark"
                                        onValueChange={(event, selectedDate) => {
                                            if (selectedDate) {
                                                setWorkoutDate(selectedDate);
                                            }
                                        }}
                                    />
                                )}

                                <Pressable
                                    style={styles.doneButton}
                                    onPress={() => setShowDatePicker(false)}
                                >
                                    <Text style={styles.doneButtonText}>
                                        Done
                                    </Text>
                                </Pressable>

                            </View>
                        </View>
                    </Modal>
                ) : (
                    showDatePicker && (
                        <DateTimePicker
                            value={workoutDate}
                            mode="date"
                            display="default"
                            onValueChange={(event, selectedDate) => {
                                setShowDatePicker(false);

                                if (event.type === 'set' && selectedDate) {
                                    setWorkoutDate(selectedDate);
                                }
                            }}
                        />
                    )
                )
            }
        </SafeAreaView >

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#121212'
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#F5F5F5',
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 14,
        color: '#A0A0A0',
        lineHeight: 21,
        marginBottom: 24,
    },

    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#383838',
        paddingTop: 14

    },

    switchLabel: {
        color: '#F5F5F5',
        fontSize: 16,
    },

    dateText: {
        color: '#E8C76A',
        fontSize: 16,
        marginTop: 24,
    },

    workoutCard: {
        backgroundColor: '#1F1F1F',
        borderRadius: 16,
        padding: 20,
        marginTop: 16,
    },

    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#383838',
        marginTop: 16,
        paddingTop: 16,
    },

    dateLabel: {
        color: '#A0A0A0',
        fontSize: 13,
        marginBottom: 6,

    },

    dateValue: {
        color: '#F5F5F5',
        fontSize: 16,
        fontWeight: '500',
    },

    skillLabel: {
        color: '#F5F5F5',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
    },

    skillsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 10,
    },

    skillButton: {
        width: '48%',
        padding: 14,
        backgroundColor: '#303030',
        borderRadius: 10,
        alignItems: 'center',
    },

    selectedSkill: {
        backgroundColor: '#8C783F',
    },

    skillButtonText: {
        color: '#F5F5F5',
        fontSize: 14,
        fontWeight: '500',
    },

    durationLabel: {
        color: '#F5F5F5',
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 12,
    },


    durationSection: {
        borderTopWidth: 1,
        borderTopColor: '#383838',
        marginTop: 20,
        paddingTop: 20,
    },

    durationInput: {
        backgroundColor: '#303030',
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: '#F5F5F5',
        borderWidth: 1,
        borderColor: '#424242',
    },

    scrollContent: {
        flexGrow: 1,
        paddingBottom: 24,
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        padding: 20,
    },

    modalContent: {
        backgroundColor: '#1F1F1F',
        borderRadius: 16,
        padding: 16,
    },

    modalTitle: {
        color: '#F5F5F5',
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 12,
    },

    doneButton: {
        backgroundColor: '#E8C76A',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 16,
    },

    doneButtonText: {
        color: '#121212',
        fontSize: 16,
        fontWeight: '600',
    },

    saveButton: {
        backgroundColor: '#E8C76A',
        borderRadius: 10,
        padding: 16,
        alignItems: 'center',
        marginTop: 24,
    },

    saveButtonText: {
        color: '#121212',
        fontSize: 16,
        fontWeight: 'bold',
    },

    arrowBack: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 20,
        color: '#E8C76A',
        fontWeight: 'bold'
    },

    backText: {
        color: '#E8C76A',
        fontSize: 16,
        fontWeight: 'bold'
    },

})