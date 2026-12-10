
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
} from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Text style={styles.title}>
        SCORELINE
      </Text>

      <Text style={styles.subtitle}>
        Discover Your Favourite Sports Teams
      </Text>

      <Text style={styles.message}>
        Welcome to Scoreline!
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101828',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#D0D5DD',
    textAlign: 'center',
    marginTop: 12,
  },
  message: {
    fontSize: 18,
    color: '#53D5A5',
    marginTop: 35,
  },
});
  