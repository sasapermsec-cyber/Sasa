import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal
} from 'react-native';
import axios from 'axios';

const SkillTreeScreen = ({ navigation, route }) => {
  const { token, userId, archetype, goal } = route.params;
  const [availableSkillPoints, setAvailableSkillPoints] = useState(3);
  const [unlockedSkills, setUnlockedSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [showSkillModal, setShowSkillModal] = useState(false);

  const skillTrees = {
    speedrunner: {
      name: 'SpeedRunner Skills',
      color: '#FF6B35',
      skills: [
        {
          id: 'quick_delivery',
          name: 'Quick Delivery',
          description: 'Unlock food and package delivery gigs',
          level: 1,
          cost: 1,
          icon: '🚗',
          benefits: ['Access to delivery apps', 'Faster acceptance rates', 'Priority orders'],
          gigTypes: ['food_delivery', 'package_delivery', 'errands']
        },
        {
          id: 'time_management',
          name: 'Time Management',
          description: 'Complete gigs faster with better planning',
          level: 2,
          cost: 1,
          requires: ['quick_delivery'],
          icon: '⏱️',
          benefits: ['20% faster completion', 'Bonus for early delivery', 'Time-based rewards'],
          gigTypes: ['all']
        },
        {
          id: 'area_knowledge',
          name: 'Area Knowledge',
          description: 'Master navigation in your local area',
          level: 2,
          cost: 1,
          requires: ['quick_delivery'],
          icon: '🗺️',
          benefits: ['Optimal route planning', 'Traffic avoidance', 'Local shortcuts'],
          gigTypes: ['delivery', 'local_tasks']
        }
      ]
    },
    strategist: {
      name: 'Strategist Skills',
      color: '#4ECDC4',
      skills: [
        {
          id: 'creative_design',
          name: 'Creative Design',
          description: 'Unlock graphic design and creative gigs',
          level: 1,
          cost: 1,
          icon: '🎨',
          benefits: ['Access to design platforms', 'Higher paying creative gigs', 'Portfolio building'],
          gigTypes: ['graphic_design', 'video_editing', 'content_creation']
        },
        {
          id: 'tech_skills',
          name: 'Tech Skills',
          description: 'Access technology and programming gigs',
          level: 1,
          cost: 1,
          icon: '💻',
          benefits: ['Web development gigs', 'App testing opportunities', 'IT support tasks'],
          gigTypes: ['web_development', 'app_testing', 'tech_support']
        },
        {
          id: 'quality_focus',
          name: 'Quality Focus',
          description: 'Deliver higher quality work for better ratings',
          level: 2,
          cost: 1,
          requires: ['creative_design', 'tech_skills'],
          icon: '⭐',
          benefits: ['Better client ratings', 'Repeat customers', 'Premium gig access'],
          gigTypes: ['all']
        }
      ]
    },
    connector: {
      name: 'Connector Skills',
      color: '#45B7D1',
      skills: [
        {
          id: 'social_promotions',
          name: 'Social Promotions',
          description: 'Unlock brand promotion and marketing gigs',
          level: 1,
          cost: 1,
          icon: '📢',
          benefits: ['Event staffing', 'Brand ambassador roles', 'Social media promotions'],
          gigTypes: ['brand_promotion', 'event_staffing', 'influencer_marketing']
        },
        {
          id: 'sales_skills',
          name: 'Sales Skills',
          description: 'Access sales and customer service gigs',
          level: 1,
          cost: 1,
          icon: '💰',
          benefits: ['Commission-based earnings', 'Sales targets', 'Customer interaction'],
          gigTypes: ['sales', 'customer_service', 'telemarketing']
        },
        {
          id: 'network_building',
          name: 'Network Building',
          description: 'Build connections for better opportunities',
          level: 2,
          cost: 1,
          requires: ['social_promotions', 'sales_skills'],
          icon: '🤝',
          benefits: ['Referral bonuses', 'Exclusive gig access', 'Team leadership roles'],
          gigTypes: ['all']
        }
      ]
    }
  };

  const currentTree = skillTrees[archetype];

  useEffect(() => {
    loadUserSkills();
  }, []);

  const loadUserSkills = async () => {
    try {
      const response = await axios.get(`/api/users/${userId}/skills`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUnlockedSkills(response.data.skills || []);
      setAvailableSkillPoints(3 - (response.data.skills?.length || 0));
    } catch (error) {
      console.error('Failed to load skills:', error);
    }
  };

  const canUnlockSkill = (skill) => {
    if (unlockedSkills.includes(skill.id)) return false;
    if (availableSkillPoints < skill.cost) return false;
    if (skill.requires) {
      return skill.requires.every(req => unlockedSkills.includes(req));
    }
    return true;
  };

  const handleSkillPress = (skill) => {
    setSelectedSkill(skill);
    setShowSkillModal(true);
  };

  const handleUnlockSkill = async (skill) => {
    if (!canUnlockSkill(skill)) return;

    try {
      await axios.post(`/api/users/${userId}/skills`, {
        skillId: skill.id,
        skillName: skill.name
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUnlockedSkills(prev => [...prev, skill.id]);
      setAvailableSkillPoints(prev => prev - skill.cost);
      setShowSkillModal(false);

      Alert.alert('Success', `You've unlocked ${skill.name}!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to unlock skill');
    }
  };

  const handleContinue = async () => {
    try {
      await axios.post('/api/referrals/complete-onboarding', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      // It's not critical if this fails, so we won't block the user
      console.error('Failed to mark referral as complete:', error);
    }

    navigation.navigate('MainApp', {
      screen: 'GigMap',
      params: { token, userId },
    });
  };

  const getSkillStatus = (skill) => {
    if (unlockedSkills.includes(skill.id)) return 'unlocked';
    if (canUnlockSkill(skill)) return 'available';
    return 'locked';
  };

  const renderSkillNode = (skill) => {
    const status = getSkillStatus(skill);
    const isAvailable = status === 'available';
    const isUnlocked = status === 'unlocked';
    const isLocked = status === 'locked';

    return (
      <TouchableOpacity
        key={skill.id}
        style={[
          styles.skillNode,
          isUnlocked && styles.skillNodeUnlocked,
          isAvailable && styles.skillNodeAvailable,
          isLocked && styles.skillNodeLocked
        ]}
        onPress={() => handleSkillPress(skill)}
        disabled={isLocked}
      >
        <Text style={[
          styles.skillIcon,
          isUnlocked && styles.skillIconUnlocked,
          isLocked && styles.skillIconLocked
        ]}>
          {skill.icon}
        </Text>
        <Text style={styles.skillName}>{skill.name}</Text>
        <Text style={styles.skillLevel}>Lvl {skill.level}</Text>
        {isLocked && <Text style={styles.lockedText}>🔒</Text>}
        {isUnlocked && <Text style={styles.unlockedText}>✓</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Unlock Your Skills</Text>
          <Text style={styles.subtitle}>
            Spend your skill points to access better gigs
          </Text>

          <View style={styles.skillPointsContainer}>
            <Text style={styles.skillPointsText}>
              Available Skill Points: {availableSkillPoints}
            </Text>
          </View>
        </View>

        <View style={styles.treeContainer}>
          <Text style={[styles.treeName, { color: currentTree.color }]}>
            {currentTree.name}
          </Text>

          <View style={styles.skillsGrid}>
            {currentTree.skills.map(skill => renderSkillNode(skill))}
          </View>
        </View>

        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>💡 Tips:</Text>
          <Text style={styles.tip}>• You can earn more skill points by leveling up</Text>
          <Text style={styles.tip}>• Some skills require prerequisites</Text>
          <Text style={styles.tip}>• Choose skills that match your preferred gig types</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>
            Start Hustling!
          </Text>
        </TouchableOpacity>
      </View>

      {/* Skill Detail Modal */}
      <Modal
        visible={showSkillModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSkillModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedSkill && (
              <>
                <Text style={styles.modalTitle}>{selectedSkill.name}</Text>
                <Text style={styles.modalIcon}>{selectedSkill.icon}</Text>
                <Text style={styles.modalDescription}>
                  {selectedSkill.description}
                </Text>

                <View style={styles.benefitsSection}>
                  <Text style={styles.benefitsTitle}>Benefits:</Text>
                  {selectedSkill.benefits.map((benefit, index) => (
                    <Text key={index} style={styles.benefit}>• {benefit}</Text>
                  ))}
                </View>

                <View style={styles.gigTypesSection}>
                  <Text style={styles.gigTypesTitle}>Unlocks Gig Types:</Text>
                  {selectedSkill.gigTypes.map((type, index) => (
                    <View key={index} style={styles.gigTypeTag}>
                      <Text style={styles.gigTypeText}>{type}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowSkillModal(false)}
                  >
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>

                  {canUnlockSkill(selectedSkill) && (
                    <TouchableOpacity
                      style={[
                        styles.unlockButton,
                        { backgroundColor: currentTree.color }
                      ]}
                      onPress={() => handleUnlockSkill(selectedSkill)}
                    >
                      <Text style={styles.unlockButtonText}>
                        Unlock ({selectedSkill.cost} point{selectedSkill.cost > 1 ? 's' : ''})
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  header: {
    alignItems: 'center',
    marginBottom: 30,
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
    marginBottom: 20,
  },
  skillPointsContainer: {
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  skillPointsText: {
    color: '#ffd700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  treeContainer: {
    marginBottom: 30,
  },
  treeName: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },
  skillNode: {
    width: '48%',
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#333',
  },
  skillNodeUnlocked: {
    backgroundColor: '#2a5a2a',
    borderColor: '#4CAF50',
  },
  skillNodeAvailable: {
    borderColor: '#ff6b35',
  },
  skillNodeLocked: {
    backgroundColor: '#333',
    opacity: 0.6,
  },
  skillIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  skillIconUnlocked: {
    color: '#4CAF50',
  },
  skillIconLocked: {
    color: '#666',
  },
  skillName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  skillLevel: {
    fontSize: 12,
    color: '#ccc',
  },
  lockedText: {
    position: 'absolute',
    top: 5,
    right: 5,
  },
  unlockedText: {
    position: 'absolute',
    top: 5,
    right: 5,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  tipsContainer: {
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  tip: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 4,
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
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#2a2a2a',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 15,
  },
  modalDescription: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 20,
  },
  benefitsSection: {
    marginBottom: 20,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  benefit: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 4,
  },
  gigTypesSection: {
    marginBottom: 20,
  },
  gigTypesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  gigTypeTag: {
    backgroundColor: '#3a3a3a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  gigTypeText: {
    color: '#fff',
    fontSize: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  closeButton: {
    flex: 1,
    backgroundColor: '#666',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  unlockButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  unlockButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SkillTreeScreen;