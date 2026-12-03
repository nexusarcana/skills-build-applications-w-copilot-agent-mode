import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CapabilityCard title="Leaderboard" description="Compare team point totals." />;
  if (error) return <section><h2 className="h4">Leaderboard</h2><div role="alert" className="alert alert-danger">{error}</div></section>;
  if (entries.length === 0) return <section><h2 className="h4">Leaderboard</h2><p>No leaderboard rankings or scores are available.</p></section>;

  return (
    <section>
      <h2 className="h4">Leaderboard</h2>
      <ol className="list-group list-group-numbered">
        {entries.map((entry) => (
          <li className="list-group-item" key={entry.teamName}>
            {entry.teamName}: {entry.totalPoints} points
          </li>
        ))}
      </ol>
    </section>
  );
}
