import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CapabilityCard title="Activities" description="Track student activity minutes and points." />;
  if (error) return <section><h2 className="h4">Activities</h2><div role="alert" className="alert alert-danger">{error}</div></section>;
  if (activities.length === 0) return <section><h2 className="h4">Activities</h2><p>No activities have been recorded.</p></section>;

  return (
    <section>
      <h2 className="h4">Activities</h2>
      <ul className="list-group">
        {activities.map((activity, index) => (
          <li className="list-group-item" key={`${activity.type}-${index}`}>
            {activity.type}: {activity.minutes} minutes ({activity.points} points)
          </li>
        ))}
      </ul>
    </section>
  );
}
