// ============================================================
// LearnMate — Root App Component
// Manages global state: screen, session, messages, stats
// ============================================================
import { useState, useCallback } from 'react';
import LandingScreen from './components/LandingScreen.jsx';
import Sidebar from './components/Sidebar.jsx';
import ChatArea from './components/ChatArea.jsx';

const SCREENS = { LANDING: 'landing', LEARNING: 'learning' };

const INITIAL_STATS = {
  messageCount:   0,
  quizzesTaken:   0,
  correctAnswers: 0,
};

export default function App() {
  const [screen, setScreen]               = useState(SCREENS.LANDING);
  const [session, setSession]             = useState(null);   // { topic, level }
  const [messages, setMessages]           = useState([]);
  const [topicsCovered, setTopicsCovered] = useState([]);
  const [stats, setStats]                 = useState(INITIAL_STATS);
  const [sidebarOpen, setSidebarOpen]     = useState(false);

  // TEST: handleStart should initialize a new session and switch to LEARNING screen
  const handleStart = useCallback(({ topic, level }) => {
    setSession({ topic, level });
    setMessages([]);
    setTopicsCovered([]);
    setStats(INITIAL_STATS);
    setScreen(SCREENS.LEARNING);
    setSidebarOpen(false);
  }, []);

  // TEST: handleNewTopic should clear all state and return to LANDING screen
  const handleNewTopic = useCallback(() => {
    setScreen(SCREENS.LANDING);
    setSession(null);
    setMessages([]);
    setTopicsCovered([]);
    setStats(INITIAL_STATS);
  }, []);

  if (screen === SCREENS.LANDING) {
    return <LandingScreen onStart={handleStart} />;
  }

  return (
    <div style={styles.appLayout}>
      {/* Left sidebar */}
      <Sidebar
        topic={session.topic}
        level={session.level}
        topicsCovered={topicsCovered}
        stats={stats}
        onNewTopic={handleNewTopic}
        isMobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
      />

      {/* Main chat area */}
      <ChatArea
        session={session}
        messages={messages}
        setMessages={setMessages}
        stats={stats}
        setStats={setStats}
        topicsCovered={topicsCovered}
        setTopicsCovered={setTopicsCovered}
        onOpenSidebar={() => setSidebarOpen(true)}
      />
    </div>
  );
}

const styles = {
  appLayout: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
    background: '#111111',
  },
};
