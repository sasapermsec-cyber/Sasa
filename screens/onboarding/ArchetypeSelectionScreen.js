import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated
} from 'react-native';

const ArchetypeSelectionScreen = ({ navigation, route }) => {
  const { token, userId } = route.params;
  const [selectedArchetype, setSelectedArchetype] = useState(null);
  const [animation] = useState(new Animated.Value(0));

  const archetypes = [
    {
      id: 'speedrunner',
      name: 'SpeedRunner',
      icon: '⚡',
      description: 'Fast-paced gigs expert',
      traits: ['Quick turnaround', 'Delivery focus', 'High energy'],
      bestFor: ['Food delivery', 'Quick tasks', 'Urgent gigs'],
      color: '#FF6B35'
    },
    {
      id: 'strategist',
      name: 'Strategist',
      icon: '🎯',
      description: 'Skills-based hustler',
      traits: ['Planning', 'Technical skills', 'Quality focus'],
      bestFor: ['Creative work', 'Tech services', 'Tutoring'],
      color: '#4ECDC4'
    },
    {
      id: 'connector',
      name: 'Connector',
      icon: '🔗',
      description: 'Network & social gigs',
      traits: ['People skills', 'Communication', 'Networking'],
      bestFor: ['Promotions', 'Sales', 'Event staffing'],
      color: '#45B7D1'
    }
  ];

  const handleSelectArchetype = (archetype) => {
    setSelectedArchetype(archetype);

    // Bounce animation
    Animated.sequence([
      Animated.timing(animation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(animation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();
  };

  const handleContinue = async () => {
    if (!selectedArchetype) return;

    try {
      // Save archetype selection to user profile
      await axios.patch(`/api/users/${userId}/archetype`, {
        archetype: selectedArchetype.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      navigation.navigate('HustleGoal', {
        token,
        userId,
        archetype: selectedArchetype.id
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to save selection');
    }
  };

  const scaleInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05]
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Choose Your Hustler Type</Text>
        <Text style={styles.subtitle}>
          Select the style that matches how you want to earn
        </Text>

        <View style={styles.archetypesContainer}>
          {archetypes.map((archetype) => (
            <TouchableOpacity
              key={archetype.id}
              style={[
                styles.archetypeCard,
                selectedArchetype?.id === archetype.id && [
                  styles.selectedCard,
                  { borderColor: archetype.color }
                ]
              ]}
              onPress={() => handleSelectArchetype(archetype)}
            >
              <Animated.View style={{
                transform: selectedArchetype?.id === archetype.id ? [{ scale: scaleInterpolate }] : []
              }}>
                <Text style={[styles.archetypeIcon, { color: archetype.color }]}>
                  {archetype.icon}
                </Text>

                <Text style={styles.archetypeName}>{archetype.name}</Text>
                <Text style={styles.archetypeDescription}>
                  {archetype.description}
                </Text>

                <View style={styles.traitsContainer}>
                  {archetype.traits.map((trait, index) => (
                    <View key={index} style={styles.traitTag}>
                      <Text style={styles.traitText}>{trait}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.bestForContainer}>
                  <Text style={styles.bestForTitle}>Best For:</Text>
                  {archetype.bestFor.map((item, index) => (
                    <Text key={index} style={styles.bestForItem}>• {item}</Text>
                  ))}
                </View>
              </Animated.View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedArchetype && styles.disabledButton
          ]}
          onPress={handleContinue}
          disabled={!selectedArchetype}
        >
          <Text style={styles.continueButtonText}>
            Continue to Goals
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
  archetypesContainer: {
    gap: 20,
  },
  archetypeCard: {
    backgroundColor: '#2a2a2a',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    backgroundColor: '#333',
    borderWidth: 2,
  },
  archetypeIcon: {
    fontSize: 40,
    textAlign: 'center',
    marginBottom: 10,
  },
  archetypeName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  archetypeDescription: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 15,
  },
  traitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 15,
  },
  traitTag: {
    backgroundColor: '#3a3a3a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  traitText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  bestForContainer: {
    backgroundColor: '#3a3a3a',
    padding: 15,
    borderRadius: 12,
  },
  bestForTitle: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8,
  },
  bestForItem: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 2,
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

export default ArchetypeSelectionScreen;