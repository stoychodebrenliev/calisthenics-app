import { View, Text, StyleSheet, Switch, Pressable, TextInput, Platform, Keyboard, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

export default function AddWorkoutScreen() {

    const [completed, setCompleted] = useState(false);
    const [workoutDate, setWorkoutDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [skills, setSkills] = useState([]);
    const [selectedSkillId, setSelectedSkillId] = useState(null);
    const [duration, setDuration] = useState('');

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

    return (

        <SafeAreaView style={styles.container}>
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

                {showDatePicker && (
                    <DateTimePicker
                        value={workoutDate}
                        mode="date"
                        onValueChange={(event, selectedDate) => {
                            setWorkoutDate(selectedDate);
                            setShowDatePicker(false);
                        }}
                    />
                )}
            </KeyboardAwareScrollView>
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
})