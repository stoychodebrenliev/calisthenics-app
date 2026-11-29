import { View, Text, StyleSheet, Switch, Pressable } from 'react-native';
import { useState } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons'

export default function AddWorkoutScreen() {

    const [completed, setCompleted] = useState(false);
    const [workoutDate, setWorkoutDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>
                Add Workout
            </Text>
            <Text style={styles.subtitle}>
                Log your training session and track your progress.
            </Text>
            <View style={styles.workoutCard}>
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
        </SafeAreaView>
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
})