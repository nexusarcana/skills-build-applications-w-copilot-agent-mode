import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; reason: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." />;
  if (error) return <section><h2 className="h4">Workout suggestions</h2><div role="alert" className="alert alert-danger">{error}</div></section>;
  if (suggestions.length === 0) return <section><h2 className="h4">Workout suggestions</h2><p>No workout suggestions are available.</p></section>;

  return (
    <section>
      <h2 className="h4">Workout suggestions</h2>
      <ul className="list-group">
        {suggestions.map((workout) => (
          <li className="list-group-item" key={workout.title}>
            <strong>{workout.title}</strong>: {workout.reason}
          </li>
        ))}
      </ul>
    </section>
  );
}
