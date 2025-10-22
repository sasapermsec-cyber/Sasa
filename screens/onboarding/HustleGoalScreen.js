import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
  Alert
} from 'react-native';

const HustleGoalScreen = ({ navigation, route }) => {
  const { token, userId, archetype } = route.params;
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [customGoal, setCustomGoal] = useState({ name: '', amount: '' });

  const predefinedGoals = [
    {
      id: 'gaming_headset',
      name: 'Gaming Headset',
      image: '🎧',
      price: 45000,
      description: 'Premium quality headset for gaming'
    },
    {
      id: 'sneakers',
      name: 'Trendy Sneakers',
      image: '👟',
      price: 65000,
      description: 'Latest designer sneakers'
    },
    {
      id: 'concert_tickets',
      name: 'Concert VIP',
      image: '🎫',
      price: 150000,
      description: 'VIP tickets for your favorite artist'
    },
    {
      id: 'laptop',
      name: 'Quality Laptop',
      image: '💻',
      price: 450000,
      description: 'Powerful laptop for work and gaming'
    },
    {
      id: 'generator',
      name: 'Small Generator',
      image: '🔌',
      price: 180000,
      description: 'Reliable power backup'
    },
    {
      id: 'smartphone',
      name: 'Smartphone Upgrade',
      image: '📱',
      price: 300000,
      description: 'Latest smartphone model'
    }
  ];

  const handleSelectGoal = (goal) => {
    setSelectedGoal(goal);
    setCustomGoal({ name: '', amount: '' });
  };

  const handleCustomGoal = () => {
    setSelectedGoal({
      id: 'custom',
      name: customGoal.name,
      price: parseInt(customGoal.amount) || 0,
      image: '🎯',
      description: 'Custom goal'
    });
  };

  const validateCustomGoal = () => {
    if (!customGoal.name.trim()) {
      Alert.alert('Error', 'Please enter a goal name');
      return false;
    }
    if (!customGoal.amount || parseInt(customGoal.amount) < 1000) {
      Alert.alert('Error', 'Please enter a valid amount (minimum ₦1,000)');
      return false;
    }
    return true;
  };

  const handleContinue = async () => {
    if (!selectedGoal) {
      Alert.alert('Error', 'Please select or create a goal');
      return;
    }

    if (selectedGoal.id === 'custom' && !validateCustomGoal()) {
      return;
    }

    try {
      const goalData = {
        goalType: selectedGoal.id,
        targetAmount: selectedGoal.price,
        targetItem: selectedGoal.name,
        ...(selectedGoal.id === 'custom' && {
          customGoalName: customGoal.name
        })
      };

      await axios.patch(`/api/users/${userId}/hustle-goal`, goalData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      navigation.navigate('SkillTree', {
        token,
        userId,
        archetype,
        goal: goalData
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to save goal');
    }
  };

  const formatCurrency = (amount) => {
    return `₦${amount.toLocaleString()}`;
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>What Are You Hustling For?</Text>
        <Text style={styles.subtitle}>
          Choose your motivation - we'll track your progress!
        </Text>

        {/* Predefined Goals */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Popular Goals</Text>
          <View style={styles.goalsGrid}>
            {predefinedGoals.map((goal) => (
              <TouchableOpacity
                key={goal.id}
                style={[
                  styles.goalCard,
                  selectedGoal?.id === goal.id && styles.selectedGoalCard
                ]}
                onPress={() => handleSelectGoal(goal)}
              >
                <Text style={styles.goalIcon}>{goal.image}</Text>
                <Text style={styles.goalName}>{goal.name}</Text>
                <Text style={styles.goalPrice}>
                  {formatCurrency(goal.price)}
                </Text>
                <Text style={styles.goalDescription}>
                  {goal.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Custom Goal */}
        <View style={styles.customSection}>
          <Text style={styles.sectionTitle}>Or Set Custom Goal</Text>
          <View style={styles.customCard}>
            <TextInput
              style={styles.input}
              placeholder="Goal Name (e.g., Rent, Vacation)"
              placeholderTextColor="#666"
              value={customGoal.name}
              onChangeText={(text) => setCustomGoal(prev => ({ ...prev, name: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Amount in Naira"
              placeholderTextColor="#666"
              keyboardType="numeric"
              value={customGoal.amount}
              onChangeText={(text) => setCustomGoal(prev => ({ ...prev, amount: text }))}
            />
            <TouchableOpacity
              style={[
                styles.customGoalButton,
                (!customGoal.name || !customGoal.amount) && styles.disabledButton
              ]}
              onPress={handleCustomGoal}
              disabled={!customGoal.name || !customGoal.amount}
            >
              <Text style={styles.customGoalButtonText}>
                Set Custom Goal
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Selected Goal Preview */}
        {selectedGoal && (
          <View style={styles.selectedGoalPreview}>
            <Text style={styles.previewTitle}>Your Goal:</Text>
            <View style={styles.previewCard}>
              <Text style={styles.previewIcon}>{selectedGoal.image}</Text>
              <View style={styles.previewText}>
                <Text style={styles.previewName}>{selectedGoal.name}</Text>
                <Text style={styles.previewAmount}>
                  {formatCurrency(selectedGoal.price)}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedGoal && styles.disabledButton
          ]}
          onPress={handleContinue}
          disabled={!selectedGoal}
        >
          <Text style={styles.continueButtonText}>
            Continue to Skills
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 15,
  },
  goalsSection: {
    marginBottom: 30,
  },
  goalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  goalCard: {
    width: '48%',
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  selectedGoalCard: {
    backgroundColor: '#3a3a3a',
    borderColor: '#ff6b35',
    borderWidth: 2,
  },
  goalIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  goalName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  goalPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffd700',
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
  },
  customSection: {
    marginBottom: 30,
  },
  customCard: {
    backgroundColor: '#2a2a2a',
    padding: 20,
    borderRadius: 12,
  },
  input: {
    backgroundColor: '#3a3a3a',
    color: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  customGoalButton: {
    backgroundColor: '#4ECDC4',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  customGoalButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  selectedGoalPreview: {
    marginBottom: 20,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 10,
  },
  previewCard: {
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewIcon: {
    fontSize: 40,
    marginRight: 15,
  },
  previewText: {
    flex: 1,
  },
  previewName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  previewAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffd700',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  continueButton: {
    backgroundColor: '#ff6b35',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#666',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HustleGoalScreen;