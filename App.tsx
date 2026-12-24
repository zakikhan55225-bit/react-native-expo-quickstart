```tsx
import * as React from 'react';
import { useEffect, useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  AudioSession,
  LiveKitRoom,
  useTracks,
  VideoTrack,
  isTrackReference,
  registerGlobals,
} from '@livekit/react-native';
import { TokenSource, Track } from 'livekit-client';

registerGlobals();

type Session = { url: string; token: string; isHost: boolean };

export default function App() {
  const [serverId, setServerId] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    AudioSession.startAudioSession();
    return () => {
      AudioSession.stopAudioSession();
    };
  }, []);

  const join = async (isHost: boolean) => {
    setMessage('Connecting...');
    try {
      const source = TokenSource.developmentTokenServer(serverId.trim());
      const id = (isHost ? 'host-' : 'viewer-') + Math.floor(Math.random() * 1000000);
      const result = await source.fetch({
        roomName: 'test-live',
        participantIdentity: id,
      });
      setSession({ url: result.serverUrl, token: result.participantToken, isHost });
      setMessage('');
    } catch (error) {
      setMessage('Could not connect: ' + String(error));
    }
  };

  if (!session) {
    return (
      <View style={styles.home}>
        <TextInput
          style={styles.input}
          placeholder="Token server ID"
          placeholderTextColor="#888"
          autoCapitalize="none"
          autoCorrect={false}
          value={serverId}
          onChangeText={setServerId}
        />
        <Button title="Go Live" onPress={() => join(true)} />
        <Button title="Watch" onPress={() => join(false)} />
        <Text>{message}</Text>
      </View>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={session.url}
      token={session.token}
      connect={true}
      audio={session.isHost}
      video={session.isHost}
      options={{ adaptiveStream: { pixelDensity: 'screen' } }}
      onDisconnected={() => setSession(null)}
    >
      <LiveView isHost={session.isHost} onLeave={() => setSession(null)} />
    </LiveKitRoom>
  );
}

function LiveView({ isHost, onLeave }: { isHost: boolean; onLeave: () => void }) {
  const video = useTracks([Track.Source.Camera]).find(isTrackReference);

  return (
    <View style={styles.live}>
      {video ? (
        <VideoTrack trackRef={video} style={styles.video} />
      ) : (
        <Text style={styles.waiting}>
          {isHost ? 'Starting camera...' : 'Waiting for the host...'}
        </Text>
      )}
      <Button title={isHost ? 'End live' : 'Leave'} onPress={onLeave} />
    </View>
  );
}

const styles = StyleSheet.create({
  home: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  input: { borderWidth: 1, borderColor: '#999', borderRadius: 8, padding: 12, color: '#000' },
  live: { flex: 1, backgroundColor: '#000', paddingBottom: 48, paddingTop: 32 },
  video: { flex: 1 },
  waiting: { flex: 1, color: '#fff', textAlign: 'center', textAlignVertical: 'center' },
});
```
