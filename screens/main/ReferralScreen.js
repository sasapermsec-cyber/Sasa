import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Clipboard,
  Alert,
} from 'react-native';
import axios from 'axios';

const ReferralScreen = ({ route }) => {
  const { token } = route.params;
  const [referralData, setReferralData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    try {
      const response = await axios.get('/api/users/me/referrals', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReferralData(response.data);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch referral data.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    Clipboard.setString(referralData.referralCode);
    Alert.alert('Copied!', 'Your referral code has been copied to the clipboard.');
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#ff6b35" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.referralCodeContainer}>
        <Text style={styles.referralCodeTitle}>Your Referral Code</Text>
        <TouchableOpacity onPress={copyToClipboard}>
          <Text style={styles.referralCode}>{referralData.referralCode}</Text>
        </TouchableOpacity>
        <Text style={styles.copyText}>Tap to copy</Text>
      </View>

      <Text style={styles.referralsTitle}>Your Referrals ({referralData.referrals.length})</Text>

      <FlatList
        data={referralData.referrals}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.referralItem}>
            <Text style={styles.referralName}>
              {item.referredUser.personalInfo.firstName} {item.referredUser.personalInfo.lastName}
            </Text>
            <Text style={styles.referralDate}>
              Joined on {new Date(item.referredUser.createdAt).toLocaleDateString()}
            </Text>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You haven't referred anyone yet.</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a1a',
        padding: 20,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
    },
    referralCodeContainer: {
        backgroundColor: '#2a2a2a',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        marginBottom: 30,
    },
    referralCodeTitle: {
        color: '#ccc',
        fontSize: 16,
        marginBottom: 10,
    },
    referralCode: {
        color: '#ff6b35',
        fontSize: 32,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    copyText: {
        color: '#666',
        fontSize: 12,
        marginTop: 5,
    },
    referralsTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    referralItem: {
        backgroundColor: '#2a2a2a',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    referralName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
    referralDate: {
        color: '#ccc',
        fontSize: 12,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: '#666',
        fontSize: 16,
    },
});

export default ReferralScreen;
